import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  AttendanceRecord,
  HomeworkRecord,
  LessonRecord,
  LiveSessionRecord,
  PaymentRequestRecord,
  PaymentStatus,
  PLANS,
  PlanId,
  ProgressRecord,
  SafeUser,
  UserRole,
} from './academy-types';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  level: string;
  paymentStatus: PaymentStatus;
  planId: PlanId | null;
  paidUntil: string | null;
  createdAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  lessons: LessonRecord[];
  progress: ProgressRecord[];
  liveSessions: LiveSessionRecord[];
  homeworks: HomeworkRecord[];
  attendance: AttendanceRecord[];
  paymentRequests: PaymentRequestRecord[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'muhsin-academy-db.json');

/** Hashes a password with scrypt and a 16-byte random salt. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/** Verifies a plaintext password against a stored scrypt hash. */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hexKey, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

/** Strips sensitive passwordHash before returning user objects to clients. */
export function sanitizeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    level: user.level,
    paymentStatus: user.paymentStatus,
    planId: user.planId,
    paidUntil: user.paidUntil,
    createdAt: user.createdAt,
  };
}

export function isStudentPaid(user: Pick<UserRecord, 'role' | 'paymentStatus'>): boolean {
  if (user.role !== 'student') return true;
  return user.paymentStatus === 'paid';
}

export function hasLiveAccess(
  user: Pick<UserRecord, 'role' | 'paymentStatus' | 'planId'>
): boolean {
  if (user.role !== 'student') return true;
  return user.paymentStatus === 'paid' && user.planId === 'full';
}

function buildSeedData(): DatabaseSchema {
  const now = new Date();
  const plus30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const createdAt = now.toISOString();

  const users: UserRecord[] = [
    {
      id: 'usr-ahmet',
      name: 'Ahmet Yılmaz',
      email: 'ahmet@muhsin.edu',
      passwordHash: hashPassword('Ogrenci123!'),
      role: 'student',
      level: 'Seviye 1 · Kitap 1A',
      paymentStatus: 'paid',
      planId: 'full',
      paidUntil: plus30Days,
      createdAt,
    },
    {
      id: 'usr-zeynep',
      name: 'Zeynep Kaya',
      email: 'zeynep@muhsin.edu',
      passwordHash: hashPassword('Ogrenci123!'),
      role: 'student',
      level: 'Seviye 1 · Kitap 1A',
      paymentStatus: 'paid',
      planId: 'recorded',
      paidUntil: plus30Days,
      createdAt,
    },
    {
      id: 'usr-omer',
      name: 'Ömer Faruk Ak',
      email: 'omer@muhsin.edu',
      passwordHash: hashPassword('Ogrenci123!'),
      role: 'student',
      level: 'Seviye 2 · Kitap 2A',
      paymentStatus: 'unpaid',
      planId: null,
      paidUntil: null,
      createdAt,
    },
    {
      id: 'usr-fatih',
      name: 'M. Fatih Demir',
      email: 'fatih@muhsin.edu',
      passwordHash: hashPassword('Ogretmen123!'),
      role: 'teacher',
      level: 'Arapça & İslami Bilimler',
      paymentStatus: 'paid',
      planId: 'full',
      paidUntil: null,
      createdAt,
    },
    {
      id: 'usr-admin',
      name: 'Muhsin Yönetici',
      email: 'admin@muhsin.edu',
      passwordHash: hashPassword('Yonetici123!'),
      role: 'admin',
      level: 'Akademi Yönetimi',
      paymentStatus: 'paid',
      planId: 'full',
      paidUntil: null,
      createdAt,
    },
  ];

  const lessons: LessonRecord[] = [
    {
      id: 'unit1',
      category: 'arabic',
      navTitle: 'Ünite 1: Tanışma',
      navArabic: 'التَّحِيَّةُ',
      badge: 'Arapça · Ünite 1',
      title: 'Tanışma ve Selamlaşma',
      arabicTitle: '(التَّحِيَّةُ)',
      subtitle: 'Temel selamlaşma ve hal hatır sorma kalıpları',
      videoUrl: '/videos/arabic-lesson.mp4',
      durationLabel: '09:20',
      dialogues: [
        {
          speaker: 'Hâlid',
          ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
          tr: 'Allah’ın selamı ve rahmeti üzerinize olsun.',
        },
        {
          speaker: 'Halîl',
          ar: 'وَعَلَيْكُمُ السَّلَامُ وَرَحْمَةُ اللّٰهِ',
          tr: 'Ve aleyküm selam ve rahmetullah.',
        },
        {
          speaker: 'Hâlid',
          ar: 'كَيْفَ حَالُكَ؟',
          tr: 'Nasılsın?',
        },
        {
          speaker: 'Halîl',
          ar: 'بِخَيْرٍ، وَالْحَمْدُ لِلّٰهِ',
          tr: 'İyiyim, Allah’a hamdolsun.',
        },
      ],
      notesText:
        'Unite 1: Tanisma ve Selamlasma\n\nAnahtar Kalip 1: Es-selamu aleykum ve rahmetullah (Allahin selami uzerinize olsun).\nAnahtar Kalip 2: Keyfe haluke? (Nasilsin? - Eril) / Keyfe haluki? (Disil).\nAnahtar Kalip 3: Bi-hayr, vel-hamdulillahi (Iyiyim, Allaha hamdolsun).\n\nCalisma Onerisi: Harekeleri kapatarak diyalogu yuksek sesle 3 kez okuyunuz.',
      quiz: {
        q: '"كَيْفَ حَالُكَ؟" ifadesinin Türkçe karşılığı nedir?',
        options: ['Adın ne?', 'Nasılsın?', 'Nerelisin?'],
        correctIndex: 1,
      },
    },
    {
      id: 'unit2',
      category: 'arabic',
      navTitle: 'Ünite 2: Aile',
      navArabic: 'الأُسْرَةُ',
      badge: 'Arapça · Ünite 2',
      title: 'Aile ve Tanıtma',
      arabicTitle: '(الأُسْرَةُ)',
      subtitle: 'Diyalog metni, cümle sesleri ve ünite sonu mini alıştırma',
      videoUrl: '/videos/arabic-lesson.mp4',
      durationLabel: '12:40',
      dialogues: [
        {
          speaker: 'Ömer',
          ar: 'السَّلَامُ عَلَيْكُمْ يَا أَخِي',
          tr: 'Selamün aleyküm kardeşim.',
        },
        {
          speaker: 'Ali',
          ar: 'وَعَلَيْكُمُ السَّلَامُ، أَهْلًا وَسَهْلًا',
          tr: 'Ve aleyküm selam, hoş geldin.',
        },
        {
          speaker: 'Ömer',
          ar: 'هٰذَا أَخِي، هُوَ مُدَرِّسٌ',
          tr: 'Bu benim erkek kardeşim, o bir öğretmendir.',
        },
        {
          speaker: 'Ali',
          ar: 'أَهْلًا بِهِ، وَهٰذِهِ أُخْتِي، هِيَ طَبِيبَةٌ',
          tr: 'Hoş gelmiş, bu da benim kız kardeşim, o bir doktordur.',
        },
      ],
      notesText:
        'Unite 2: Aile ve Tanitma\n\nIsaret Zamirleri:\n- Haza (Bu - Eril): Haza ehi (Bu benim erkek kardesim).\n- Hazihi (Bu - Disil): Hazihi uhti (Bu benim kiz kardesim).\n\nMeslekler:\n- Muderrisun (Ogretmen - Eril) / Tabibetun (Doktor - Disil).\nNot: Bu unite testini dogru cozdugunuzde Unite 3 kilidi otomatik acilir.',
      quiz: {
        q: '"هٰذَا أَخِي" ifadesinin Türkçe karşılığı nedir?',
        options: ['Bu benim annem', 'Bu benim erkek kardeşim', 'Bu benim öğretmenim'],
        correctIndex: 1,
      },
    },
    {
      id: 'unit3',
      category: 'arabic',
      navTitle: 'Ünite 3: Günlük Hayat',
      navArabic: 'الْحَيَاةُ الْيَوْمِيَّةُ',
      badge: 'Arapça · Ünite 3',
      title: 'Günlük Hayat ve Vakitler',
      arabicTitle: '(الْحَيَاةُ الْيَوْمِيَّةُ)',
      subtitle: 'Günlük rutinler, saat sorma ve temel fiiller',
      videoUrl: '/videos/arabic-lesson.mp4',
      durationLabel: '14:15',
      requiresPreviousLessonId: 'unit2',
      dialogues: [
        {
          speaker: 'Târık',
          ar: 'مَتَى تَسْتَيْقِظُ مِنَ النَّوْمِ؟',
          tr: 'Uykudan ne zaman uyanırsın?',
        },
        {
          speaker: 'Tâhir',
          ar: 'أَسْتَيْقِظُ عِنْدَ الْفَجْرِ',
          tr: 'Sabah namazı vaktinde (fecirde) uyanırım.',
        },
        {
          speaker: 'Târık',
          ar: 'أَيْنَ تُصَلِّي الْفَجْرَ؟',
          tr: 'Sabah namazını nerede kılarsın?',
        },
        {
          speaker: 'Tâhir',
          ar: 'أُصَلِّي الْفَجْرَ فِي الْمَسْجِدِ',
          tr: 'Sabah namazını mescitte kılarım.',
        },
      ],
      notesText:
        'Unite 3: Gunluk Hayat ve Vakitler\n\nSoru Edatlari:\n- Meta (Ne zaman)\n- Eyne (Nerede)\n\nFiil Ornekleri:\n- Esteykizu (Uyanirim)\n- Usalli (Namaz kilarim)\n\nZaman Zarfi: Inde-l-fecri (Fecir vaktinde).',
      quiz: {
        q: '"أَسْتَيْقِظُ عِنْدَ الْفَجْرِ" cümlesinin anlamı nedir?',
        options: [
          'Akşam eve dönerim',
          'Fecir vaktinde uyanırım',
          'Öğle dersine giderim',
        ],
        correctIndex: 1,
      },
    },
    {
      id: 'fiqh',
      category: 'islamic',
      navTitle: 'Fıkıh 101 · Temel İbadetler',
      badge: 'İslami Bilimler · Fıkıh 101',
      title: 'Temel İbadetler ve Taharet',
      arabicTitle: '(فِقْهُ الْعِبَادَاتِ)',
      subtitle: 'Abdestin farzları ve günlük ibadetlerde temel hükümler',
      videoUrl: '/videos/islamic-lesson.mp4',
      durationLabel: '18:10',
      summary:
        'Bu derste taharet kavramı, abdestin farzları ve sünnetleri klasik fıkıh kaynaklarından sade örneklerle işlenir. Ders sonunda tek soruluk pekiştirme alıştırmasını çözebilirsiniz.',
      notesText:
        'Fikih 101: Temel Ibadetler ve Taharet\n\n1. Taharet: Maddi kirlerden (neces) ve hukmi kirlilikten (hades) temizlenmektir.\n2. Abdestin Farzlari (Maide 6): Yuzu yikamak, elleri dirseklerle birlikte yikamak, basin dortte birini meshetmek, ayaklari topuklarla birlikte yikamak.\n3. Sunnetler: Besmele ile baslamak, misvak kullanmak, azalari ucer kez yikamak.',
      quiz: {
        q: 'Fıkıhta "taharet" kavramı öncelikli olarak neyi ifade eder?',
        options: [
          'Maddi ve hükmi temizliği',
          'Sadece zekât hesabını',
          'Yolculuk hükümlerini',
        ],
        correctIndex: 0,
      },
    },
    {
      id: 'siyer',
      category: 'islamic',
      navTitle: 'Siyer 101 · Mekke Dönemi',
      badge: 'İslami Bilimler · Siyer 101',
      title: 'Mekke Dönemi ve İlk Yıllar',
      arabicTitle: '(السِّيرَةُ النَّبَوِيَّةُ)',
      subtitle: 'İlk vahiy, davet süreci ve kronolojik özet',
      videoUrl: '/videos/islamic-lesson.mp4',
      durationLabel: '21:05',
      summary:
        'Mekke döneminde risaletin ilk yılları, gizli ve açık davet aşamaları ile Müslümanların sabır ve tebliğ örnekleri ele alınır.',
      notesText:
        'Siyer 101: Mekke Donemi ve Ilk Yillar\n\n- Ilk Vahiy: 610 yilinda Ramazan ayinda Hira Magarasinda Alak Suresinin ilk 5 ayeti ile basladi.\n- Gizli Davet Donemi (3 yil): Darul-Erkam merkezli egitim ve iman insasi.\n- Acik Davet: Safa Tepesinden baslayan teblig sureci ve Mekke zorluklarina karsi sebat.',
      quiz: {
        q: 'İlk vahiy hangi mağarada nazil olmuştur?',
        options: ['Sevr Mağarası', 'Hira Mağarası', 'Uhud'],
        correctIndex: 1,
      },
    },
  ];

  const progress: ProgressRecord[] = [
    {
      userId: 'usr-ahmet',
      lessonId: 'unit1',
      lastVideoSecond: 12,
      completed: true,
      quizPassed: true,
      updatedAt: createdAt,
    },
    {
      userId: 'usr-ahmet',
      lessonId: 'unit2',
      lastVideoSecond: 4,
      completed: false,
      quizPassed: false,
      updatedAt: createdAt,
    },
  ];

  const liveSessions: LiveSessionRecord[] = [
    {
      id: 'sess-1',
      title: 'Seviye 1A — Ünite 2: Aile Canlı Ders',
      teacherId: 'usr-fatih',
      teacherName: 'M. Fatih Demir',
      scheduledAt: 'Bugün · 20:00',
      status: 'live',
      roomId: 'muhsin-seviye-1a-canli',
      roomMode: 'token',
      studentVisibility: 'teacher_only',
    },
    {
      id: 'sess-2',
      title: 'İslami Bilimler · Fıkıh 101 Soru Çözümü',
      teacherId: 'usr-fatih',
      teacherName: 'M. Fatih Demir',
      scheduledAt: 'Yarın · 19:00',
      status: 'scheduled',
      roomId: 'muhsin-fikih-101-canli',
      roomMode: 'token',
      studentVisibility: 'all',
    },
  ];

  const homeworks: HomeworkRecord[] = [
    {
      id: 'hw-1',
      studentId: 'usr-ahmet',
      studentName: 'Ahmet Yılmaz',
      lessonId: 'unit2',
      lessonTitle: 'Aile ve Tanıtma',
      submissionText:
        'Hâzâ ehî, hüve müderrisün. Hâzihî uhtî, hiye tabîbetün cümlelerini okudum ve defterime harekeli olarak yazdım.',
      submittedAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
      status: 'pending',
      grade: null,
      feedback: null,
    },
    {
      id: 'hw-2',
      studentId: 'usr-zeynep',
      studentName: 'Zeynep Kaya',
      lessonId: 'fiqh',
      lessonTitle: 'Temel İbadetler ve Taharet',
      submissionText:
        'Maide Suresi 6. ayette geçen abdestin 4 farzını maddeler halinde özetledim.',
      submittedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
      grade: null,
      feedback: null,
    },
  ];

  const attendance: AttendanceRecord[] = [
    {
      sessionId: 'sess-1',
      studentId: 'usr-ahmet',
      status: 'present',
      markedAt: createdAt,
    },
  ];

  const paymentRequests: PaymentRequestRecord[] = [
    {
      id: 'pay-1',
      userId: 'usr-omer',
      userName: 'Ömer Faruk Ak',
      userEmail: 'omer@muhsin.edu',
      planId: 'full',
      amountTry: PLANS.full.priceTry,
      method: 'bank_transfer',
      referenceNote: 'EFT Dekont No: TR-88421 (Aylık Tam Akademi)',
      status: 'pending',
      createdAt,
      reviewedAt: null,
    },
  ];

  return {
    users,
    lessons,
    progress,
    liveSessions,
    homeworks,
    attendance,
    paymentRequests,
  };
}

function writeDbAtomic(db: DatabaseSchema) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

/** Reads the persistent JSON database, seeding it on first access. */
export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DB_PATH)) {
    const seeded = buildSeedData();
    writeDbAtomic(seeded);
    return seeded;
  }

  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw) as DatabaseSchema;
  if (Array.isArray(parsed.liveSessions)) {
    for (const sess of parsed.liveSessions) {
      if (
        sess.studentVisibility !== 'teacher_only' &&
        sess.studentVisibility !== 'all'
      ) {
        sess.studentVisibility = 'all';
      }
    }
  }
  return parsed;
}

/** Mutates and atomically persists the database, returning the callback's value. */
export function updateDb<T>(mutator: (db: DatabaseSchema) => T): T {
  const db = readDb();
  const result = mutator(db);
  writeDbAtomic(db);
  return result;
}
