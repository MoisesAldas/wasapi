import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq, desc, sql, and, asc } from 'drizzle-orm';
import { createGroqClient, generateText, generatePrompt } from '@vendedor/ai';
import { generarEmbedding } from '../utils/embeddings';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const connection = new Redis(redisUrl, { maxRetriesPerRequest: null });
const publisher = new Redis(redisUrl);

console.log('🤖 AI Worker inicializado. Escuchando [incoming-messages]...');

const worker = new Worker('incoming-messages', async (job) => {
  const { empresaId, conversacionId, text: mensajeActual, to: fullJid, mensajeId } = job.data;
  
  console.log(`[AI-WORKER] Recibido mensaje de ${fullJid} (Empresa: ${empresaId}): "${mensajeActual}" (ID: ${mensajeId})`);

  try {
    // 1. Obtener configuración del bot y nombre de la empresa
    const [config] = await db.select({
      promptSistema: schema.configuracionBot.promptSistema,
      documentoConocimiento: schema.configuracionBot.documentoConocimiento,
      activo: schema.configuracionBot.activo,
      temperatura: schema.configuracionBot.temperatura,
      maxTokens: schema.configuracionBot.maxTokens,
      nombreEmpresa: schema.empresas.nombre
    })
    .from(schema.configuracionBot)
    .innerJoin(schema.empresas, eq(schema.empresas.id, schema.configuracionBot.empresaId))
    .where(eq(schema.configuracionBot.empresaId, empresaId))
    .limit(1);

    if (!config || !config.activo) {
      console.log(`[AI-WORKER] Bot inactivo o no configurado para empresa ${empresaId}. Omitiendo.`);
      return;
    }

    // 2. Obtener historial (memoria a corto plazo)
    // Traemos los últimos 10 mensajes
    const historialRaw = await db.select()
      .from(schema.mensajes)
      .where(and(
        eq(schema.mensajes.conversacionId, conversacionId),
        sql`${schema.mensajes.id} < ${mensajeId}` // Solo mensajes ANTERIORES al actual
      ))
      .orderBy(asc(schema.mensajes.timestamp)) // Ascendente para que el AI vea el flujo natural
      .limit(10);
    
    // Ya vienen en orden por el asc(timestamp)
    const historial = historialRaw.map(m => ({
      role: m.emisor === 'bot' ? 'assistant' : 'user',
      content: m.contenido
    }));

    // 2.5 BÚSQUEDA SEMÁNTICA (RAG con pgvector)
    let contextoDinamico = '';
    try {
      const msgEmbedding = await generarEmbedding(mensajeActual);
      
      // Similitud coseno: 1 - distancia. Entre mayor, mas similares.
      const similarity = sql<number>`1 - (${schema.recursosConocimiento.embedding} <=> ${JSON.stringify(msgEmbedding)})`;
      
      const resultadosRAG = await db.select({
        contenido: schema.recursosConocimiento.contenido,
        similitud: similarity
      })
      .from(schema.recursosConocimiento)
      .where(eq(schema.recursosConocimiento.empresaId, empresaId))
      .orderBy(desc(similarity))
      .limit(4);

      // Filtramos los que tengan una similitud mínima aceptable (> 0.65)
      const resultadosRelevantes = resultadosRAG.filter(r => r.similitud > 0.65);
      
      if (resultadosRelevantes.length > 0) {
        contextoDinamico = '\n\n[MEMORIA DINAMICA RECUPERADA (RAG)]\nEl sistema buscó en la base de datos de la empresa y encontró esta info relevante para responder:\n';
        resultadosRelevantes.forEach((r) => {
          contextoDinamico += `> ${r.contenido}\n`;
        });
        console.log(`[AI-WORKER] RAG inyectó ${resultadosRelevantes.length} recursos al contexto.`);
      }
    } catch (ragError) {
      console.error(`[AI-WORKER] Error buscando contexto RAG:`, ragError);
    }

    // 3. Crear Prompt
    const iaConfig = {
      provider: 'groq' as const,
      model: 'llama-3.1-8b-instant', // Por defecto si no está en db
      temperature: config.temperatura || 0.7,
      maxTokens: config.maxTokens || 500,
    };

    const promptContext = {
      nombreEmpresa: config.nombreEmpresa || 'Nuestra Empresa',
      systemPrompt: config.promptSistema || 'Eres un asistente útil.',
      documentoConocimiento: (config.documentoConocimiento || 'No tienes contexto adicional.') + contextoDinamico,
      historial,
      mensajeActual
    };

    const promptText = generatePrompt(promptContext, iaConfig);
    
    // 4. Llamar al LLM (Groq u OpenRouter) usando la clave del sistema
    const apiKeyGroq = process.env.GROQ_API_KEY;
    
    if (!apiKeyGroq) {
      throw new Error('No se encontró la configuración global de GROQ_API_KEY.');
    }

    const groq = createGroqClient(apiKeyGroq);
    
    console.log(`[AI-WORKER] Pensando respuesta para ${fullJid}...`);
    const { text: iaResponse } = await generateText({
      model: groq(iaConfig.model),
      prompt: promptText,
      temperature: iaConfig.temperature,
      maxTokens: iaConfig.maxTokens,
    });

    console.log(`[AI-WORKER] Respuesta generada: "${iaResponse.substring(0, 50)}..."`);

    // 5. Publicar a Redis para que WhatsApp Service lo envíe
    console.log(`[AI-WORKER] Publicando respuesta a 'outgoing-messages' para ${fullJid}...`);
    await publisher.publish('outgoing-messages', JSON.stringify({
      empresaId,
      to: fullJid,
      text: iaResponse,
      conversacionId
    }));
    
    console.log(`[AI-WORKER] Job#${job.id} completado con éxito para ${fullJid}.`);

  } catch (error) {
    console.error(`[AI-WORKER] Error CRÍTICO procesando mensaje Job#${job.id}:`, error);
    throw error;
  }
}, { 
  connection,
  concurrency: 5 // Permitir procesar hasta 5 mensajes en paralelo
});

worker.on('failed', (job, err) => {
  console.error(`[AI-WORKER] Job falló: ${job?.id}. Error: ${err.message}`);
});

worker.on('completed', (job) => {
  console.log(`[AI-WORKER] Job#${job.id} finalizado.`);
});
