import { ChapterId, LetterItem, MiniGift, StarMessage } from '../types/experience';

export const EXPERIENCE_META = {
  title: 'A World That Begins With You',
  subtitle: 'For Maa',
  signature: 'Made with all my heart, just for you ♡',
};

export const CHAPTER_INFO: Record<
  ChapterId,
  { id: ChapterId; label: string; shortTitle: string; theme: 'ivory' | 'warm' | 'midnight' | 'paper' }
> = {
  1: {
    id: 1,
    label: 'Chapter I',
    shortTitle: 'A World That Begins With You',
    theme: 'ivory',
  },
  2: {
    id: 2,
    label: 'Chapter II',
    shortTitle: 'A Birthday With Little Surprises',
    theme: 'warm',
  },
  3: {
    id: 3,
    label: 'Chapter III',
    shortTitle: 'If Every Star Were a Thank You',
    theme: 'midnight',
  },
  4: {
    id: 4,
    label: 'Chapter IV',
    shortTitle: "Letters I Don't Say Out Loud",
    theme: 'paper',
  },
};

export const DEFAULT_PHOTO_CAPTIONS: string[] = [
  "A little moment I'll always keep.",
  'One of my favourite pieces of our story.',
  'Some memories never stop feeling like home.',
  'If I could bottle up a moment, it might be this one.',
];

export const CHAPTER_ONE_DATA = {
  kicker: 'A little world, made with all my love',
  heading: 'A World That Begins With You',
  openingParagraphs: [
    'Dear Maa,',
    'Before I knew what the world was, you were already my whole world.',
    'You were my first home, my safest place, my quietest comfort, and the heart behind so many of my happiest memories.',
    'There are a thousand things I could say to you, and somehow, the simplest words still feel too small.',
    'So today, I made you something.',
    "A little journey through all the love that words don't always know how to hold.",
    'This is for you, Maa.',
    'Always and forever.',
  ],
  primaryCta: 'Step Into Our Little World',
  handwrittenCaption: 'Made with all my heart, just for you ♡',
  memoriesButton: 'Add Our Memories',
};

export const CHAPTER_TWO_DATA = {
  heading: 'Today, the world celebrates you.',
  supportingMessage:
    'Because someone as wonderful as you deserves a little magic, a little laughter, and all the happiness in the world.',
  birthdayLine: 'Happy Birthday, Maa ♡',
  wishInstruction: 'Make a little wish, Maa.',
  wishSubtext: 'Take a deep breath, make your wish, and blow out your candles.',
  micButtonLabel: 'Blow Out the Candles',
  tapButtonLabel: 'Tap to Blow Out the Candles',
  micExplanation:
    'To blow out the candles with your breath, your browser will ask to listen through your microphone for a moment. Nothing is ever recorded, saved, or sent anywhere.',
  celebrationHeadline: 'May every wish your heart makes find its way to you.',
  celebrationMessage:
    "Maa, you've spent so much of your life making other people happy. Today, I hope happiness finds its way back to you in a thousand beautiful little ways.",
  nextPrompt: 'One more little surprise awaits you.',
  discoverSurprisesCta: 'Discover Your Little Surprises',
  surprisesIntro: 'Three small keepsakes waiting to be opened',
  allSurprisesOpenedNote: 'Every little surprise opened, with all my love.',
  nextChapterCta: "There's something written in the stars for you...",
  gifts: [
    {
      id: 'gift-1',
      title: 'A Little Reminder',
      message:
        'You are loved more deeply than words can explain, appreciated more than you probably realise, and cherished in more ways than you will ever know.',
    },
    {
      id: 'gift-2',
      title: 'A Tiny Promise',
      message:
        'No matter how busy life becomes or how much I grow, I will always want to make time for you, create memories with you, and remind you how special you are to me.',
    },
    {
      id: 'gift-3',
      title: 'A Wish for You',
      message:
        'I wish you more peaceful mornings, more reasons to laugh, more moments of pride, more adventures, more good health, and countless little reasons to feel happy.',
    },
  ] as MiniGift[],
};

export const CHAPTER_THREE_DATA = {
  heading: 'If Every Star Were a Thank You',
  supportingMessage:
    'If I could turn every thank you into a star, Maa, the sky would never be dark again.',
  introParagraphs: [
    'There are so many little things I am grateful for. Some are too big to explain, and some are so small that I may not even have noticed them until much later.',
    'Tonight, let the stars say a few of them for me.',
  ],
  completionHeadline:
    'If every star were a thank you, Maa, I would still run out of stars before I ran out of reasons.',
  completionTransition:
    "There's one thing I want to tell you, without hiding it in the stars.",
  nextChapterCta: 'Read My Letters',
  stars: [
    {
      id: 1,
      x: 14,
      y: 26,
      size: 'lg',
      message: 'Thank you for being my first home, long before I knew what home meant.',
      connections: [2, 5],
    },
    {
      id: 2,
      x: 24,
      y: 16,
      size: 'md',
      message: 'Thank you for the love that never asked me to earn it.',
      connections: [1, 3, 6],
    },
    {
      id: 3,
      x: 37,
      y: 21,
      size: 'sm',
      message:
        'Thank you for the little things you did that may have seemed ordinary to you, but meant the world to me.',
      connections: [2, 4, 7],
    },
    {
      id: 4,
      x: 50,
      y: 13,
      size: 'lg',
      message: 'Thank you for being patient with me, even on the days I made it difficult.',
      connections: [3, 8, 9],
    },
    {
      id: 5,
      x: 11,
      y: 52,
      size: 'md',
      message:
        'Thank you for believing in me when I was still figuring out who I wanted to become.',
      connections: [1, 6, 11],
    },
    {
      id: 6,
      x: 25,
      y: 44,
      size: 'lg',
      message:
        'Thank you for the comfort of knowing that, no matter what happens, there is a place where I belong.',
      connections: [2, 5, 7, 12],
    },
    {
      id: 7,
      x: 39,
      y: 39,
      size: 'md',
      message:
        'Thank you for teaching me things through your actions that no book could ever teach me.',
      connections: [3, 6, 8, 13],
    },
    {
      id: 8,
      x: 54,
      y: 35,
      size: 'sm',
      message: 'Thank you for every time you put love into the smallest details.',
      connections: [4, 7, 10, 14],
    },
    {
      id: 9,
      x: 68,
      y: 18,
      size: 'md',
      message: 'Thank you for celebrating my happiness as if it were your own.',
      connections: [4, 10, 15],
    },
    {
      id: 10,
      x: 78,
      y: 32,
      size: 'lg',
      message:
        'Thank you for giving me roots to grow from and the courage to find my own way.',
      connections: [8, 9, 15, 16],
    },
    {
      id: 11,
      x: 18,
      y: 74,
      size: 'sm',
      message:
        'Thank you for the laughter, the warmth, and the little moments that make life feel beautiful.',
      connections: [5, 12],
    },
    {
      id: 12,
      x: 33,
      y: 66,
      size: 'md',
      message: 'Thank you for loving me in ways I am still learning to understand.',
      connections: [6, 11, 13],
    },
    {
      id: 13,
      x: 49,
      y: 61,
      size: 'lg',
      message: 'Thank you for being you, without needing to be anything else.',
      connections: [7, 12, 14],
    },
    {
      id: 14,
      x: 65,
      y: 57,
      size: 'md',
      message:
        'Thank you for every sacrifice I saw, and for the countless things I may never fully know.',
      connections: [8, 13, 16],
    },
    {
      id: 15,
      x: 87,
      y: 22,
      size: 'sm',
      message: 'Thank you for making the world a little kinder simply by being in it.',
      connections: [9, 10, 16],
    },
    {
      id: 16,
      x: 82,
      y: 68,
      size: 'lg',
      message:
        'And above all, thank you for being my Maa. That will always be one of the greatest gifts of my life.',
      connections: [10, 14, 15],
    },
  ] as StarMessage[],
};

export const CHAPTER_FOUR_DATA = {
  heading: "Letters I Don't Say Out Loud",
  openingParagraphs: [
    'Some feelings are easy to carry and difficult to say.',
    'Some thank-yous arrive too late, some hugs last shorter than they should, and some words stay in our hearts because we assume the people we love already know.',
    "But today, Maa, I don't want to assume.",
    'I want you to know.',
  ],
  letters: [
    {
      id: 'letter-1',
      number: 'Letter I',
      title: 'Things I Should Say More Often',
      subtitle: 'For the quiet gratitude of everyday life',
      paragraphs: [
        'Dear Maa,',
        "I don't think I tell you enough how much you mean to me.",
        'Sometimes, in the middle of everyday life, I forget to stop and say the simplest things.',
        'Thank you for being there. Thank you for caring. Thank you for the little things that often go unnoticed. Thank you for making even the ordinary days feel special.',
        'I may not always express it perfectly, but please never mistake my silence for a lack of love.',
        'You mean more to me than I could ever fit into a single letter.',
        'I love you, Maa. More than these words could ever explain.',
      ],
    },
    {
      id: 'letter-2',
      number: 'Letter II',
      title: "Things I'm Beginning to Understand",
      subtitle: 'On the quiet language of your love',
      paragraphs: [
        'Dear Maa,',
        'As I grow older, I find myself understanding little things differently.',
        'I understand that love is not always a grand gesture. Sometimes, it is a small reminder, an extra helping of food, a question about how the day went, a worry hidden behind a smile, or simply being there without being asked.',
        'I am beginning to understand how much love can live inside the smallest things.',
        'And the more I understand, the more grateful I feel for you.',
        'If I can carry even a little of your kindness, your strength, and your way of loving people into the world, I will consider myself fortunate.',
        'Thank you for showing me what love can look like, Maa.',
      ],
    },
    {
      id: 'letter-3',
      number: 'Letter III',
      title: 'My Little Promise to You',
      subtitle: 'For all the days still ahead of us',
      paragraphs: [
        'Dear Maa,',
        'Life will keep moving. I will keep growing, learning, making mistakes, and finding my way through the world.',
        'But through all of it, I want to remember what matters.',
        "I want to keep making memories with you. I want to make time for the conversations that don't need a reason. I want to celebrate the little things with you, listen when you need me, and be there in the moments that matter.",
        'I know I cannot repay every kindness or return every sacrifice. Love was never a transaction, and yours certainly never was.',
        'But I can keep choosing to show you that you matter.',
        'I hope I can make you proud, make you laugh, and give you countless reasons to smile.',
        'And I hope that, wherever life takes me, you will always feel how deeply you are loved.',
      ],
    },
    {
      id: 'letter-4',
      number: 'Letter IV',
      title: 'If You Remember Just One Thing',
      subtitle: 'The heart of everything I wanted to say',
      isFinal: true,
      paragraphs: [
        'Dear Maa,',
        'If there is just one thing I want you to remember from today, it is this:',
        'You are so, so loved.',
        'Not because of everything you do for everyone. Not because of how much you give, how much you carry, or how many things you manage to make better.',
        'You are loved simply because you are you.',
        'You deserve happiness that asks nothing of you. You deserve rest without guilt, laughter without a reason, mornings that feel peaceful, and days filled with things that make your heart happy.',
        'I hope life gives you back some of the beautiful things you have given to the people around you.',
        'And if I ever get so caught up in growing up that I forget to say it often enough, I hope you will remember this little world I made for you.',
        'Every word here comes from a place in my heart that will always belong to you.',
        'Happy Birthday, Maa.',
        'Thank you for being my first home, my constant comfort, and one of the greatest blessings of my life.',
        'I love you. Today, tomorrow, and in all the ordinary days in between.',
      ],
      closing: 'Forever your son. ♡',
    },
  ] as LetterItem[],
  finalRevealLead: 'One last thing, Maa...',
  finalRevealQuote:
    'Of all the things I could ever become, I hope I never stop being someone who makes you feel loved.',
  finalBirthday: 'Happy Birthday, Maa.',
  finalSignature: 'Forever your son. Always your little one. ♡',
  restartCta: 'Read It All Again',
};
