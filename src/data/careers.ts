export type CareerId = 'programmer' | 'police' | 'teacher' | 'farmer' | 'doctor' | 'astronaut'

export type Career = {
  id: CareerId
  emoji: string
  img: string
  /** The bright tile each character stands on. */
  tile: string
  /** The colour the glass rim catches on this character's pages. */
  accent: string
  tagKey: string
  /** Order of the MindAR targets in assets/targets.mind. */
  targetIndex: number
}

export const CAREERS: Career[] = [
  {
    id: 'programmer',
    emoji: '💻',
    img: '/assets/characters/char-programmer.webp',
    tile: '#E8F4FD',
    accent: '#4D96FF',
    tagKey: 'tag.technology',
    targetIndex: 0,
  },
  {
    id: 'police',
    emoji: '👮',
    img: '/assets/characters/char-police.webp',
    tile: '#EDF2FF',
    accent: '#5C6BC0',
    tagKey: 'tag.public_safety',
    targetIndex: 1,
  },
  {
    id: 'teacher',
    emoji: '📚',
    img: '/assets/characters/char-teacher.webp',
    tile: '#FFF8E1',
    accent: '#FFB300',
    tagKey: 'tag.education',
    targetIndex: 2,
  },
  {
    id: 'farmer',
    emoji: '🌾',
    img: '/assets/characters/char-farmer.webp',
    tile: '#F1F8E9',
    accent: '#6BCB77',
    tagKey: 'tag.agriculture',
    targetIndex: 3,
  },
  {
    id: 'doctor',
    emoji: '🩺',
    img: '/assets/characters/char-doctor.webp',
    tile: '#FCE4EC',
    accent: '#FF6B6B',
    tagKey: 'tag.healthcare',
    targetIndex: 4,
  },
  {
    id: 'astronaut',
    emoji: '🚀',
    img: '/assets/characters/char-astronaut.webp',
    tile: '#EDE7F6',
    accent: '#A855F7',
    tagKey: 'tag.space',
    targetIndex: 5,
  },
]

export const CAREER_ICONS: Record<CareerId, [string, string, string]> = {
  programmer: ['🖥️', '🎮', '🐛'],
  police: ['🚔', '🔍', '🤝'],
  teacher: ['📝', '🗣️', '⭐'],
  farmer: ['🌱', '🚜', '☀️'],
  doctor: ['🔬', '💊', '🏥'],
  astronaut: ['🛸', '🔭', '🧑‍🚀'],
}

export function getCareer(id: string | undefined): Career | undefined {
  return CAREERS.find((career) => career.id === id)
}
