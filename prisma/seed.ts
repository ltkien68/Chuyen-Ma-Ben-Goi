import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const genres = [
  ["Chuyện ma có thật", "chuyen-ma-co-that"],
  ["Kinh dị dân gian", "kinh-di-dan-gian"],
  ["Kỳ án", "ky-an"],
  ["Tâm linh làng quê", "tam-linh-lang-que"],
  ["Truyện ma thời xưa", "truyen-ma-thoi-xua"],
  ["Hài hước", "hai-huoc"],
  ["Tình cảm", "tinh-cam"],
  ["Creepypasta", "creepypasta"],
  ["Truyện ngắn", "truyen-ngan"],
  ["Truyện dài", "truyen-dai"],
] as const;

type SeedStory = {
  slug: string;
  title: string;
  summary: string;
  genres: string[];
  featured?: boolean;
  views: number;
  daysAgo: number;
  chapters: [title: string, content: string][];
};

// Truyện mẫu tự viết để chạy thử giao diện — thay bằng truyện thật qua Prisma Studio hoặc trang quản trị.
const stories: SeedStory[] = [];

async function main() {
  for (const [name, slug] of genres) {
    await prisma.genre.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }

  for (const s of stories) {
    const createdAt = new Date(Date.now() - s.daysAgo * 86_400_000);
    await prisma.story.deleteMany({ where: { slug: s.slug } });
    await prisma.story.create({
      data: {
        slug: s.slug,
        title: s.title,
        summary: s.summary,
        featured: s.featured ?? false,
        views: s.views,
        createdAt,
        genres: { connect: s.genres.map((slug) => ({ slug })) },
        chapters: {
          create: s.chapters.map(([title, content], i) => ({ number: i + 1, title, content, createdAt })),
        },
      },
    });
  }
  console.log(`Seeded ${genres.length} thể loại, ${stories.length} truyện.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
