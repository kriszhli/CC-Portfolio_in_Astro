import cookie from '../assets/lessons/cookie.png';
import lunch from '../assets/lessons/lunch.png';
import march from '../assets/lessons/march.png';

const pdfBase = `${import.meta.env.BASE_URL}/assets/PDFs`;

export const lessons = [
  {
    id: 'reading',
    subject: 'Reading',
    artwork: cookie,
    title: 'The Smart Cookie',
    question: 'What does it mean to be smart?',
    description: 'After we read The Smart Cookie by Jory John, children write three things they do well on a paper cookie and add it to our class jar.',
    url: `${pdfBase}/SmartCookie.pdf`,
  },
  {
    id: 'math',
    subject: 'Math',
    artwork: lunch,
    title: 'Favorite school lunch',
    question: 'How do we know which lunch won?',
    description: 'Over three days, second graders turn votes into bar graphs. First we compare school lunches. Then we collect our own data about favorite seasons.',
    url: `${pdfBase}/Math.pdf`,
  },
  {
    id: 'social-studies',
    subject: 'Social studies',
    artwork: march,
    title: 'Why do people march?',
    question: 'Whose voices do we hear?',
    description: 'Across four weeks, children read about real marches, choose something they want to change at school and draw a route for a march of their own.',
    url: `${pdfBase}/SocialStudies.pdf`,
  },
] as const;
