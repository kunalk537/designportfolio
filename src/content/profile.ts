export const profile = {
  name: 'kunal kaushik',
  // Portrait framing is controlled in index.css.
  portrait: '/portrait-chest-up.jpg' as string,
  // Add a sentence about hobbies or life outside engineering here.
  personalNote: '' as string,
  age: 18,
  book: {
    title: 'The Idea Factory',
    author: 'Jon Gertner',
    href: 'https://www.amazon.com/dp/B005GSZIWG',
  },
  song: {
    title: 'Where Is Gone?',
    artist: 'Fontaines D.C., ROSALÍA',
    href: 'https://open.spotify.com/track/79qjt8xBRaIZfBzthXsI4D',
  } as { title: string; artist: string; href: string },
  headline: 'Electrical engineering & robotics',
  intro:
    "I'm Kunal, an electrical engineering student at the University of Illinois Urbana-Champaign. I build robots, embedded systems, and computer vision tools.",
  focus: ['Embedded', 'Controls', 'Sensing', 'Mechatronics'],
  education: {
    school: 'University of Illinois Urbana-Champaign',
    degree: 'B.S. Electrical Engineering, Minor in Computer Science',
    period: '2026 — 2029',
    detail: 'Focus: chip design, robotics, and embedded systems',
  },
  availability: {
    status: 'Quick to reply',
    detail:
      "I usually respond to emails the same day, and I'm always looking for new things to learn — happy to chat about embedded, controls, computer vision, or anything robotics-adjacent.",
  },
  /*
  currentExperience: {
    role: 'Wilcox High School',
    org: 'Senior',
    period: 'Sep 2025 — Present',
    summary:
      'Closed-loop joint control, sensor calibration, and bring-up tooling for an autonomous platform demoed monthly.',
    tags: ['Embedded', 'Controls', 'Bring-up'],
  },
  */
  links: {
    email: 'kunalkaushik537@gmail.com',
    emailHref:
      'https://mail.google.com/mail/?view=cm&fs=1&to=kunalkaushik537%40gmail.com&su=Hello%20from%20your%20portfolio',
    goodreads: 'https://www.goodreads.com/user/show/193429407-kunal-kaushik',
    github: 'https://github.com/kunalk537',
    twitter: 'https://x.com/kunalsk_',
    linkedin: 'https://www.linkedin.com/in/kunalkaushik537',
  },
} as const

export type Profile = typeof profile


