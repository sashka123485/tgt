const Telegraf = require('telegraf');
const bot = new Telegraf(process.env.Bot_token=8263350619:AAE4EGT4leA2dwRtn6oQq3AkYjp5bZikDqk);

// Клавиатура для последнего вопроса
const toadQuestion = [
  ['Да, обожаю жаб! 🐸'],
  ['Нет, не люблю'],
  ['Нейтрально отношусь']
];

// Хранилище заявок
const pendingApplications = {};

// Обработчик команды /start
bot.command('start', async (ctx) => {
  await ctx.reply('Привет! Заполни, пожалуйста, анкету для присоединения к нашему серверу.');
  
  const questions = [
    "1. Ваш Telegram username (начинается с @):",
    "2. Ваш ник на сервере:",
    "3. Ваш возраст:",
    "4. Что будете делать на сервере:",
    "5. Знаете ли вы Create и другие механизмы?",
    "6. Вы любите жаб? (вопрос от жабы)"
  ];

  let answers = [];
  
  for(let i = 0; i < questions.length; i++) {
    if(i === questions.length - 1) {
      await ctx.reply(questions[i], {
        reply_markup: {
          inline_keyboard: toadQuestion
        }
      });
    } else {
      await ctx.reply(questions[i]);
    }
    
    const message = await ctx.waitMessage();
    answers.push(message.text);
  }

  // Сохраняем заявку в хранилище
  pendingApplications[ctx.chat.id] = {
    answers: answers,
    userChatId: ctx.chat.id
  };

  // Отправляем результаты админу с кнопкой одобрения
  await bot.telegram.sendMessage(
    process.env.ADMIN_ID=8536399106,
    `Новая анкета от ${ctx.chat.id}:\n\n` +
    `1. Telegram: ${answers[0]}\n` +
    `2. Ник: ${answers[1]}\n` +
    `3. Возраст: ${answers[2]}\n` +
    `4. Деятельность: ${answers[3]}\n` +
    `5. Знание Create: ${answers[4]}\n` +
    `6. Отношение к жабам: ${answers[5]}`,
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Одобрить', callback_data: `approve_${ctx.chat.id}` }],
          [{ text: 'Отклонить', callback_data: `reject_${ctx.chat.id}` }]
        ]
      }
    }
  );

  await ctx.reply('Спасибо за заполнение анкеты! Ожидайте ответа.');
});

// Обработчик callback-запросов
bot.action(/^approve_|reject_/, async (ctx) => {
  const { chatId } = ctx.match[0].split('_')[1];
  const action = ctx.match[0].split('_')[0];
  
  if (!pendingApplications[chatId]) return;

  const userChatId = pendingApplications[chatId].userChatId;
  
  if (action === 'approve') {
    await bot.telegram.sendMessage(
      userChat.id,
      '🎉 Ваша заявка одобрена! Добро пожаловать в наинаш сервер'
    );
    
    await ctx.reply('Заявка одобрена.');
  } else {
    await bot.telegram.sendMessage(
      userChatId,
      '🚫 К сожалению, ваша заявка не одобрена.'
    );
    
    await ctx.reply('Заявка отклонена.');
  }

  delete pendingApplications[chatId];
});

bot.launch();
