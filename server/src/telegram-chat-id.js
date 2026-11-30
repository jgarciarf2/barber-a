import 'dotenv/config';

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error('Falta TELEGRAM_BOT_TOKEN en server/.env');
  process.exit(1);
}

try {
  const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates`, {
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    console.error('Telegram rechazó la consulta. Revisa el token del bot.');
    process.exit(1);
  }

  const chats = new Map();
  for (const update of result.result || []) {
    const message = update.message || update.edited_message;
    if (message?.chat?.id != null) {
      chats.set(String(message.chat.id), {
        id: String(message.chat.id),
        name: [message.chat.first_name, message.chat.last_name].filter(Boolean).join(' ') || message.chat.title || 'Chat',
        username: message.chat.username ? `@${message.chat.username}` : '',
      });
    }
  }

  if (!chats.size) {
    console.log('Aún no hay chats recientes. Abre el bot en Telegram, pulsa Iniciar y envíale /start; luego vuelve a ejecutar este comando.');
  } else {
    console.log('Chats que han iniciado conversación con el bot:');
    for (const chat of chats.values()) console.log(`${chat.name}${chat.username ? ` (${chat.username})` : ''}: ${chat.id}`);
    console.log('\nUsa el ID correspondiente al barbero como TELEGRAM_CHAT_ID.');
  }
} catch {
  console.error('No se pudo consultar Telegram. Revisa tu conexión e intenta de nuevo.');
  process.exit(1);
}
