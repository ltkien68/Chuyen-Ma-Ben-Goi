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
const stories: SeedStory[] = [
  {
    slug: "tieng-go-cua-luc-ba-gio",
    title: "Tiếng gõ cửa lúc ba giờ",
    summary:
      "Căn phòng trọ giá rẻ bất ngờ ở cuối hẻm có một luật lạ: ba giờ sáng, ai gõ cửa cũng không được mở. Người thuê mới không tin.",
    genres: ["chuyen-ma-co-that"],
    featured: true,
    views: 1820,
    daysAgo: 1,
    chapters: [
      [
        "Căn phòng cuối hẻm",
        "Tôi chuyển vào phòng trọ số 9 vào một tối mưa tháng Bảy. Giá thuê chỉ bằng nửa những phòng xung quanh, bà chủ nhà nhận tiền cọc mà không nhìn vào mắt tôi.\n\nTrước khi đi, bà dặn đúng một câu: \"Ba giờ sáng, ai gõ cửa cũng đừng mở.\"\n\nTôi cười, nghĩ bà sợ trộm. Hẻm sâu, đèn đường chập chờn, chuyện ấy cũng dễ hiểu.\n\nĐêm đầu tiên trôi qua yên ả. Đêm thứ hai cũng vậy. Đến đêm thứ ba, đúng lúc đồng hồ điện thoại nhảy sang 3:00, có ba tiếng gõ nhẹ vang lên.",
      ],
      [
        "Người đứng ngoài hiên",
        "Tiếng gõ đều đặn, không vội. Cốc. Cốc. Cốc. Rồi im lặng rất lâu, lâu đến mức tôi nghe rõ tiếng tim mình.\n\n\"Con ơi, mở cửa cho mẹ.\"\n\nGiọng mẹ tôi. Nhưng mẹ tôi đang ở quê, cách đây ba trăm cây số.\n\nTôi nhìn qua khe cửa. Ngoài hiên không có ai, chỉ có một vệt nước kéo dài từ bậc thềm tới sát chân cửa, như thể có người vừa đi từ dưới mưa lên và đứng đó, rất gần.\n\nSáng hôm sau, tôi hỏi bà chủ nhà về người thuê trước. Bà im lặng một lúc rồi nói: \"Nó mở cửa.\"",
      ],
    ],
  },
  {
    slug: "cay-gao-dau-lang",
    title: "Cây gạo đầu làng",
    summary:
      "Cả làng tránh đi qua gốc gạo sau khi trời tối. Thằng Tí cá cược với lũ bạn rằng nó dám ngủ một đêm dưới tán cây.",
    genres: ["kinh-di-dan-gian", "tam-linh-lang-que"],
    featured: true,
    views: 2410,
    daysAgo: 2,
    chapters: [
      [
        "Lời thách",
        "Làng tôi có một cây gạo già đứng chắn ngay đầu ngõ. Mùa hoa nở đỏ rực, đẹp đến nao lòng, nhưng không ai dám đi qua đó sau giờ cơm tối.\n\nNgười lớn bảo gốc gạo là chỗ trú của những vong không nhà. Bọn trẻ chúng tôi nửa tin nửa ngờ.\n\nThằng Tí là đứa gan nhất. Nó cược với cả bọn một con diều giấy rằng nó dám trải chiếu ngủ một đêm ngay dưới tán cây.",
      ],
      [
        "Những bông hoa rụng ngược",
        "Đêm ấy trăng sáng. Chúng tôi nấp sau bụi tre nhìn thằng Tí nằm khểnh dưới gốc gạo, tay gối đầu, miệng huýt sáo.\n\nGần nửa đêm, hoa gạo bắt đầu rụng. Không phải rụng xuống, mà từng bông từ mặt đất bay ngược lên cành, lặng lẽ như có ai nhặt từng bông gắn lại.\n\nThằng Tí ngồi bật dậy. Nó không chạy. Nó ngẩng đầu, nói chuyện với ai đó trên cây bằng một giọng mà chúng tôi chưa từng nghe.",
      ],
      [
        "Phần kết: Con diều giấy",
        "Sáng ra, người làng tìm thấy thằng Tí ngủ say dưới gốc gạo, người không một vết xước. Nó nhớ hết mọi chuyện, chỉ không nhớ mình đã nói gì.\n\nTừ đó, mỗi mùa hoa gạo, Tí lại mang một con diều giấy treo lên cành thấp nhất. Hỏi vì sao, nó chỉ bảo: \"Có người ở trên đó chưa bao giờ được thả diều.\"",
      ],
    ],
  },
  {
    slug: "chuyen-xe-cuoi-ve-ben",
    title: "Chuyến xe cuối về bến",
    summary:
      "Tài xế xe buýt đêm nhận ra hành khách ở ghế cuối không bao giờ xuống xe, và cũng không ai thấy người đó lên.",
    genres: ["chuyen-ma-co-that", "ky-an"],
    featured: true,
    views: 1310,
    daysAgo: 3,
    chapters: [
      [
        "Ghế cuối",
        "Anh Hùng lái tuyến xe buýt đêm đã mười năm. Chuyến cuối xuất bến lúc 23 giờ, thường chỉ lác đác vài người.\n\nĐêm thứ Năm ấy, khi xe về tới bến, anh nhìn gương chiếu hậu và thấy một người phụ nữ mặc áo dài trắng vẫn ngồi im ở ghế cuối.\n\nAnh đi xuống tận nơi. Ghế trống. Chỉ có một tấm vé giấy loại cũ, in giá tiền đã không còn dùng từ hai mươi năm trước.",
      ],
      [
        "Hồ sơ năm ấy",
        "Anh Hùng mang tấm vé đến phòng lưu trữ của công ty. Người thủ kho già lục ra một tập hồ sơ ố vàng: một vụ tai nạn trên chính tuyến đường này, vào đúng đêm thứ Năm, đúng chuyến cuối.\n\nTrong danh sách hành khách có một dòng bị gạch bỏ, không ghi tên, chỉ ghi: \"Ghế cuối, chưa xác định.\"",
      ],
    ],
  },
  {
    slug: "gieng-nuoc-nha-ba-tu",
    title: "Giếng nước nhà bà Tư",
    summary:
      "Nước giếng nhà bà Tư trong vắt quanh năm, nhưng bà cấm con cháu thả gàu xuống sau khi mặt trời lặn.",
    genres: ["tam-linh-lang-que", "truyen-ma-thoi-xua"],
    views: 980,
    daysAgo: 5,
    chapters: [
      [
        "Điều cấm",
        "Nhà bà Tư có cái giếng đá ong xây từ thời ông cố. Nước giếng mát lạnh, mùa hạn cả xóm sang xin.\n\nBà chỉ có một điều cấm: mặt trời lặn rồi thì không ai được thả gàu.\n\nĐứa cháu từ thành phố về chơi hè không biết chuyện. Tối đó nó khát, ra giếng kéo một gàu nước đầy, uống một hơi rồi đi ngủ.",
      ],
      [
        "Ai đang ở dưới giếng",
        "Nửa đêm, cả nhà nghe tiếng ai gọi tên đứa cháu từ ngoài sân, tiếng vọng như phát ra từ một chỗ rất sâu.\n\nBà Tư thắp nén nhang, ra đứng cạnh miệng giếng nói chuyện rất lâu. Sáng hôm sau, bà sai người đậy giếng bằng tấm đá lớn, và không ai trong nhà nhắc lại chuyện đêm đó nữa.",
      ],
    ],
  },
  {
    slug: "ong-thay-cung-say-ruou",
    title: "Ông thầy cúng say rượu",
    summary:
      "Một ông thầy cúng nổi tiếng nghiện rượu được mời trừ tà cho căn nhà mới xây, và mọi chuyện đi lệch khỏi kịch bản từ chén thứ ba.",
    genres: ["hai-huoc", "tam-linh-lang-que"],
    views: 1650,
    daysAgo: 7,
    chapters: [
      [
        "Chén thứ nhất",
        "Ông Ba Rượu là thầy cúng có tiếng ở vùng này, tiếng về cả hai mặt: cúng thì linh, uống thì không ai bằng.\n\nNhà anh Lâm mới xây, đêm nào cũng nghe tiếng bước chân trên gác. Anh mời ông Ba về, bày mâm cỗ với một can rượu đế.\n\nÔng Ba rót chén thứ nhất mời thổ địa, chén thứ hai mời vong, chén thứ ba ông tự uống.",
      ],
      [
        "Hai người cùng say",
        "Đến nửa đêm, cả nhà anh Lâm nghe trên gác có hai giọng hát karaoke chênh phô. Một giọng là ông Ba. Giọng kia không ai nhận ra.\n\nSáng ra, ông Ba xuống nhà, mặt tỉnh bơ: \"Xong rồi. Nó chỉ buồn vì không ai nói chuyện với nó. Thỉnh thoảng nhớ để cho nó một chén.\"",
      ],
    ],
  },
  {
    slug: "bo-ao-dai-trong-tu-go",
    title: "Bộ áo dài trong tủ gỗ",
    summary:
      "Cô gái mua lại chiếc tủ gỗ cũ ở chợ đồ xưa. Bên trong có một bộ áo dài được ủi phẳng, và mỗi sáng nó lại nằm ở một chỗ khác.",
    genres: ["truyen-ma-thoi-xua", "ky-an"],
    featured: true,
    views: 2050,
    daysAgo: 9,
    chapters: [
      [
        "Chợ đồ xưa",
        "Linh mua chiếc tủ gỗ cẩm lai với giá rẻ bất ngờ. Ông chủ tiệm chỉ dặn: \"Đồ bên trong, cô cứ giữ nguyên.\"\n\nBên trong là một bộ áo dài lụa màu lam, ủi phẳng phiu, thơm mùi bồ kết.\n\nSáng hôm sau, bộ áo dài được treo ngay ngắn trên móc sau cửa phòng ngủ. Linh chắc chắn mình chưa hề lấy nó ra.",
      ],
      [
        "Người chủ cũ",
        "Linh quay lại chợ hỏi ông chủ tiệm. Ông kể chiếc tủ thuộc về một cô dâu trong một đám cưới không bao giờ diễn ra, cách đây hơn nửa thế kỷ.\n\nĐêm đó, Linh để bộ áo dài trên giường và nói khẽ: \"Chị cứ mặc đi.\" Sáng ra, bộ áo đã được gấp lại, đặt ngay ngắn trong tủ, và từ đó không bao giờ di chuyển nữa.",
      ],
    ],
  },
  {
    slug: "con-duong-khong-co-ten",
    title: "Con đường không có tên",
    summary:
      "Bản đồ trên điện thoại chỉ một lối tắt qua rừng cao su. Con đường ấy không có tên, và càng đi càng dài thêm.",
    genres: ["chuyen-ma-co-that"],
    views: 720,
    daysAgo: 12,
    chapters: [
      [
        "Lối tắt",
        "Ba đứa chúng tôi chạy xe máy về quê ăn Tết, tới đoạn rừng cao su thì điện thoại báo có lối tắt tiết kiệm bốn mươi phút.\n\nCon đường đất đỏ thẳng tắp, hai bên hàng cây đều tăm tắp như kẻ chỉ. Chúng tôi chạy mãi, chạy mãi, đồng hồ trên điện thoại vẫn đứng yên ở 17:42.",
      ],
      [
        "Cột cây số",
        "Lần thứ ba đi qua cùng một cột cây số sơn trắng, chúng tôi dừng xe. Thằng Khoa lấy bút viết tên ba đứa lên cột.\n\nChạy thêm một đoạn, chúng tôi lại gặp cột cây số ấy. Trên đó có tên ba đứa, và bên dưới là rất nhiều cái tên khác, nét chữ đã mờ theo năm tháng.",
      ],
    ],
  },
  {
    slug: "dem-canh-nha-xac",
    title: "Đêm canh nhà xác",
    summary:
      "Ca trực đầu tiên của một bảo vệ mới ở bệnh viện huyện. Sổ giao ca có một dòng dặn kỳ lạ viết bằng mực đỏ.",
    genres: ["ky-an", "chuyen-ma-co-that"],
    views: 1500,
    daysAgo: 15,
    chapters: [
      [
        "Sổ giao ca",
        "Ca trực đầu tiên của tôi bắt đầu lúc 22 giờ. Người bảo vệ cũ giao chìa khóa, chỉ vào cuốn sổ giao ca rồi đi về rất vội.\n\nTrang cuối có một dòng mực đỏ: \"Nếu ngăn số 4 gõ ba tiếng, gõ lại hai tiếng. Đừng gõ ba.\"",
      ],
      [
        "Ngăn số 4",
        "Hai giờ sáng, tôi nghe ba tiếng gõ khô khốc từ dãy ngăn lạnh. Tay tôi run, tôi gõ lại hai tiếng như sổ dặn.\n\nIm lặng. Rồi từ bên trong vọng ra một tiếng thở dài rất nhẹ, như người vừa được trả lời đúng câu mình chờ đợi bấy lâu.",
      ],
    ],
  },
];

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
