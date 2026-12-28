import { Passage } from '../types';

/**
 * Vietnam passage batch (28 Dec 2026): 6 original
 * Vietnamese passages for the twenty-sixth international
 * country. Honest pattern first: Vietnam has no verified
 * national typing cutoff. The công chức (civil service)
 * exam has no standard typing stage; vòng 1 is multiple
 * choice (kiến thức chung and ngoại ngữ) and vòng 2 is a
 * written professional paper, and văn thư / lưu trữ posts
 * test professional content without publishing a speed
 * figure. Competitor claims of a statutory 35 WPM were
 * not verified against an official source and are not
 * repeated. Employer evidence runs higher: thư ký văn
 * phòng textbook standard 60-70 chữ a minute (English 50
 * từ a minute), a hospital hành chính / thư ký y khoa
 * advert asking 50 từ a minute ten-finger, and job-spec
 * examples around 60 từ a minute. Vietnamese is Latin
 * script with diacritics typed through Telex or VNI
 * input (UniKey), so native practice is live from day
 * one and tone marks are the real skill. Original
 * passages, no copied announcement text.
 */
export const VIETNAM_PASSAGES_BATCH: Passage[] = [
  {
    id: 'vietnam-vanthu-vie-01', passageNumber: 258, title: 'Công tác văn thư và quản lý hồ sơ',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'vietnam-van-thu-hanh-chinh',
    targetExams: ['vietnam-van-thu-hanh-chinh'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Văn thư & Hồ sơ', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Công tác văn thư là xương sống của mọi cơ quan hành chính vì mọi văn bản đến và đi đều phải qua sổ đăng ký, được phân loại, trình ký và lưu trữ đúng quy định. Nhân viên văn thư phải đánh máy nhanh và chính xác, bởi tên người, tên cơ quan, ngày tháng và số hiệu văn bản không được phép sai dù chỉ một ký tự. Một lỗi nhỏ trong công văn có thể khiến hồ sơ bị trả lại, chậm tiến độ xử lý và ảnh hưởng đến uy tín của đơn vị. Kỳ thi công chức ở Việt Nam không có vòng thi đánh máy chuẩn; vòng một là trắc nghiệm kiến thức chung và ngoại ngữ, vòng hai là bài thi viết chuyên môn, vì vậy không có con số tốc độ quốc gia nào được công bố chính thức. Tuy nhiên khi vào làm việc thực tế, người làm văn thư và hành chính văn phòng vẫn cần gõ được khoảng bốn mươi từ một phút với độ chính xác cao để kịp tiến độ soạn thảo tờ trình, báo cáo và biên bản họp. Luyện tập mỗi ngày mười phút bằng kiểu gõ Telex sẽ giúp ngón tay nhớ vị trí dấu thanh, phân biệt rõ các cặp chữ dễ nhầm như dấu hỏi và dấu ngã. Hãy ngồi thẳng lưng, đặt mười ngón tay lên hàng phím cơ sở và nhìn trước văn bản một đoạn ngắn. Sau mỗi buổi luyện, hãy đếm số lỗi và ghi lại kết quả một cách trung thực để thấy rõ sự tiến bộ của bản thân qua từng tuần.'
  },
  {
    id: 'vietnam-vanthu-vie-02', passageNumber: 259, title: 'Soạn thảo công văn và trình ký đúng thể thức',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'vietnam-van-thu-hanh-chinh',
    targetExams: ['vietnam-van-thu-hanh-chinh'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Công văn & Thể thức', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Soạn thảo công văn đúng thể thức là kỹ năng bắt buộc đối với cán bộ hành chính văn phòng. Mỗi văn bản đều có quốc hiệu, tiêu ngữ, tên cơ quan ban hành, số và ký hiệu, địa danh và ngày tháng, trích yếu nội dung, nội dung chính, nơi nhận và chữ ký của người có thẩm quyền. Người đánh máy phải trình bày đúng phông chữ, cỡ chữ, lề trang và khoảng cách dòng theo quy định hiện hành, đồng thời kiểm tra kỹ chính tả trước khi trình lãnh đạo ký. Trong thực tế tuyển dụng, các cơ quan và doanh nghiệp thường yêu cầu ứng viên hành chính gõ nhanh, ít lỗi, thành thạo phần mềm soạn thảo văn bản và bảng tính. Tài liệu đào tạo thư ký văn phòng thường đặt chuẩn đánh máy từ sáu mươi đến bảy mươi chữ một phút, nhưng đó là chuẩn nghề nghiệp trong sách vở, không phải quy định pháp luật cho kỳ thi công chức. Vì vậy người học cần tỉnh táo trước những quảng cáo khẳng định có một mức tốc độ bắt buộc trên toàn quốc. Cách chuẩn bị đúng đắn là luyện gõ văn bản hành chính thật đều đặn, chú ý các từ chuyên ngành như tờ trình, quyết định, thông báo, kế hoạch và báo cáo tổng kết. Khi gõ, hãy giữ nhịp đều, không vội vàng ở những đoạn có số liệu, ngày tháng và tên riêng. Độ chính xác luôn quan trọng hơn tốc độ thuần túy, vì một văn bản sai số liệu sẽ gây hậu quả lớn hơn nhiều so với việc chậm vài phút.'
  },
  {
    id: 'vietnam-vanthu-vie-03', passageNumber: 260, title: 'Lưu trữ hồ sơ và số hóa tài liệu',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'vietnam-van-thu-hanh-chinh',
    targetExams: ['vietnam-van-thu-hanh-chinh'], category: 'Exam Preparation',
    domain: 'Office Administration', syllabusTopic: 'Lưu trữ & Số hóa', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Lưu trữ hồ sơ là khâu cuối cùng nhưng không kém phần quan trọng trong chu trình xử lý văn bản của cơ quan nhà nước. Hồ sơ sau khi giải quyết xong phải được lập thành tập, đánh số trang, ghi mục lục, xác định thời hạn bảo quản và nộp vào lưu trữ cơ quan theo đúng quy trình. Ngày nay nhiều đơn vị triển khai số hóa tài liệu, quét văn bản giấy thành tập tin điện tử và quản lý trên hệ thống phần mềm dùng chung. Người làm công tác lưu trữ cần nhập dữ liệu mô tả hồ sơ thật chính xác, bởi chỉ cần sai một ký tự trong tiêu đề hoặc số hiệu, việc tra cứu sau này sẽ gặp rất nhiều khó khăn. Tốc độ đánh máy tốt giúp nhân viên xử lý khối lượng hồ sơ tồn đọng nhanh hơn, nhưng độ chính xác của dữ liệu mới là yếu tố quyết định giá trị của kho lưu trữ số. Trong các đợt tuyển dụng vị trí văn thư và lưu trữ, nhà tuyển dụng thường kiểm tra kỹ năng tin học văn phòng, khả năng soạn thảo và quản lý hồ sơ, thay vì một bài thi tốc độ gõ riêng lẻ. Do đó người chuẩn bị ứng tuyển nên luyện đồng thời cả ba kỹ năng: gõ mười ngón không nhìn phím, trình bày văn bản đúng thể thức và sắp xếp hồ sơ khoa học. Hãy dành thời gian mỗi ngày để gõ lại những đoạn văn bản hành chính mẫu, kiểm tra lỗi dấu thanh và ghi nhật ký kết quả. Sự kiên trì trong nhiều tuần sẽ tạo nên tốc độ bền vững mà không cần đánh đổi bằng sai sót.'
  },
  {
    id: 'vietnam-thuky-vie-04', passageNumber: 261, title: 'Thư ký văn phòng và lịch làm việc của lãnh đạo',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'vietnam-thu-ky-y-khoa',
    targetExams: ['vietnam-thu-ky-y-khoa'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Thư ký & Lịch họp', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Thư ký văn phòng là người giữ nhịp cho hoạt động hằng ngày của lãnh đạo và cả đơn vị. Công việc của thư ký bao gồm sắp xếp lịch họp, chuẩn bị tài liệu, ghi biên bản, tiếp nhận điện thoại, soạn thảo thư mời và theo dõi tiến độ thực hiện các kết luận sau cuộc họp. Để làm tốt vai trò này, thư ký phải đánh máy nhanh, nghe và ghi chép chính xác, đồng thời giữ bí mật thông tin tuyệt đối. Nhiều bản mô tả công việc thư ký yêu cầu tốc độ gõ khoảng sáu mươi từ một phút, bởi biên bản họp cần hoàn thiện ngay trong ngày để gửi tới các thành phần liên quan. Tuy vậy con số đó là yêu cầu của từng nhà tuyển dụng, không phải một chuẩn quốc gia áp dụng cho mọi vị trí. Người học nghề thư ký nên luyện gõ những đoạn văn có nhiều tên riêng, chức danh, số liệu và mốc thời gian, vì đó là những chi tiết dễ sai nhất trong biên bản. Kiểu gõ Telex cho phép nhập dấu thanh nhanh bằng các phím chữ, nhưng cũng dễ gây lỗi nếu ngón tay chưa quen nhịp. Hãy luyện tập với tốc độ vừa phải trước, ưu tiên đúng dấu hỏi, dấu ngã, dấu nặng, rồi mới tăng dần tốc độ khi số lỗi đã giảm rõ rệt. Bên cạnh kỹ năng gõ phím, thư ký giỏi còn cần khả năng tóm tắt ý chính, trình bày văn bản gọn gàng và giao tiếp lịch sự với khách đến làm việc. Một thư ký vừa nhanh vừa cẩn thận sẽ luôn được lãnh đạo tin tưởng giao những nhiệm vụ quan trọng. Hãy biến việc luyện gõ thành thói quen mỗi buổi sáng, ghi lại kết quả và tự đặt mục tiêu cao hơn cho tuần tiếp theo.'
  },
  {
    id: 'vietnam-thuky-vie-05', passageNumber: 262, title: 'Thư ký y khoa và hồ sơ bệnh án điện tử',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'vietnam-thu-ky-y-khoa',
    targetExams: ['vietnam-thu-ky-y-khoa'], category: 'Syllabus',
    domain: 'Healthcare Administration', syllabusTopic: 'Thư ký y khoa & Bệnh án', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Thư ký y khoa làm việc tại các bệnh viện và phòng khám, hỗ trợ bác sĩ trong việc tiếp nhận bệnh nhân, nhập thông tin hành chính, sắp xếp lịch khám và quản lý hồ sơ bệnh án điện tử. Một thông báo tuyển dụng nhân viên hành chính và thư ký y khoa từng yêu cầu ứng viên đánh máy mười ngón đạt năm mươi từ một phút, cho thấy tốc độ gõ là tiêu chí thật trong tuyển dụng ngành y. Lý do rất rõ ràng: vào giờ cao điểm, quầy tiếp nhận phải xử lý hàng trăm lượt bệnh nhân, mỗi hồ sơ gồm họ tên, ngày sinh, địa chỉ, số thẻ bảo hiểm y tế và lý do khám bệnh. Chỉ cần nhập sai một con số trong mã thẻ hoặc ngày sinh, bệnh nhân có thể gặp rắc rối khi thanh toán chi phí khám chữa bệnh. Vì vậy thư ký y khoa cần vừa nhanh vừa tuyệt đối chính xác, đặc biệt với số liệu và thuật ngữ chuyên môn như chẩn đoán, xét nghiệm, đơn thuốc và giấy chuyển tuyến. Người chuẩn bị ứng tuyển nên luyện gõ các đoạn văn y tế mẫu, làm quen với những từ dài nhiều dấu thanh và các cụm viết tắt thường gặp. Đồng thời cần rèn thái độ phục vụ tận tình, lắng nghe người bệnh và giữ bí mật thông tin sức khỏe theo đúng quy định của ngành. Tốc độ năm mươi từ một phút với độ chính xác chín mươi lăm phần trăm là mục tiêu luyện tập hợp lý cho vị trí này, nhưng hãy nhớ mỗi bệnh viện có yêu cầu riêng trong thông báo tuyển dụng của mình. Hãy kiểm tra kỹ thông báo chính thức trước khi nộp hồ sơ và chuẩn bị bằng cách luyện tập đều đặn mỗi ngày.'
  },
  {
    id: 'vietnam-thuky-vie-06', passageNumber: 263, title: 'Năm phút năm mươi từ và kỷ luật luyện tập',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'vietnam-thu-ky-y-khoa',
    targetExams: ['vietnam-thu-ky-y-khoa'], category: 'Exam Preparation',
    domain: 'Office Administration', syllabusTopic: 'Tốc độ & Kỷ luật', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Đạt năm mươi từ một phút trong năm phút liên tục nghĩa là gõ khoảng hai trăm năm mươi từ tiếng Việt có dấu, gần như không mắc lỗi chính tả. Đây là mục tiêu của nhiều người học nghề thư ký, nhưng không phải ai cũng đạt được nếu chỉ luyện tập theo cảm hứng. Bí quyết nằm ở kỷ luật: luyện mỗi ngày một khoảng thời gian cố định, bắt đầu bằng bài khởi động chậm để ngón tay vào nhịp, sau đó mới gõ bài tính giờ. Trong lúc gõ, hãy nhìn trước một cụm từ, giữ cổ tay thả lỏng và để các ngón tay tự tìm phím theo trí nhớ cơ bắp. Khi mắc lỗi dấu thanh, đừng dừng lại sửa ngay giữa chừng nếu bài thi không cho phép, vì việc dừng lại sẽ phá vỡ nhịp và làm giảm tốc độ chung. Thay vào đó, hãy ghi nhớ những cặp chữ hay nhầm lẫn để luyện riêng sau buổi học, chẳng hạn phân biệt dấu hỏi và dấu ngã trong các từ quen thuộc. Sau mỗi bài tính giờ, hãy tính tốc độ ròng bằng cách trừ đi số từ sai, rồi so sánh với kết quả của tuần trước thay vì so sánh với người khác. Tốc độ tăng bền vững thường đến chậm rãi, mỗi tuần thêm vài từ, nhưng độ chính xác phải được giữ vững ở mức cao. Người gõ nhanh mà sai nhiều sẽ phải mất thêm thời gian sửa văn bản, cuối cùng còn chậm hơn người gõ vừa phải mà ít lỗi. Hãy nhớ rằng nhà tuyển dụng đánh giá cao sự ổn định: một ứng viên gõ năm mươi từ một phút với rất ít lỗi luôn đáng tin cậy hơn người gõ bảy mươi từ nhưng sai khắp nơi. Kiên trì luyện tập đúng phương pháp, bạn sẽ đạt mục tiêu của mình.'
  }
];
