// Auto-generated initial seating assignment for The Carpet Maker event (A1-F11)
// 66 tables (64 tables x 6 seats + F8, F9 x 5 seats = 394 seats; 392 assigned, 2 vacant due to duplicate source entries: F11#5, F11#6)

export interface MissingEmployeeSeed {
  employeeId: string;
  name: string;
  preferredDepartmentNames: string[];
}

export interface InitialSeatSeed {
  seatNo: number;
  employeeId: string | null;
  name?: string;
  department?: string;
  note?: string;
}

export interface InitialTableSeed {
  code: string;
  zone: string;
  rowNumber: number;
  capacity: number;
  seats: InitialSeatSeed[];
}

export const MISSING_EMPLOYEES_TO_ENSURE: MissingEmployeeSeed[] = [
  {
    employeeId: '6920132',
    name: 'ธนากร ศิริวราดร',
    preferredDepartmentNames: ['CEO Office', 'สำนักงาน CEO'],
  },
];

export const INITIAL_SEATING_TABLES: InitialTableSeed[] = [
  {
    "code": "A1",
    "zone": "A",
    "rowNumber": 1,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6420035",
        "name": "อภิชัย ทองไทย",
        "department": "การตลาด"
      },
      {
        "seatNo": 2,
        "employeeId": "6730083",
        "name": "อัจฉริยา คุ้มทรัพย์",
        "department": "บัญชี & การเงิน"
      },
      {
        "seatNo": 3,
        "employeeId": "6920112",
        "name": "ธนากร โสภา",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 4,
        "employeeId": "4220161",
        "name": "สุรพงษ์ แก้วมาลา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "4820514",
        "name": "สมัย จุกแก้ว",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6550093",
        "name": "เตือนจิตร พงษ์กะพันธ์",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "A2",
    "zone": "A",
    "rowNumber": 2,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6620124",
        "name": "วริยา ศิริภูมิ",
        "department": "การตลาด"
      },
      {
        "seatNo": 2,
        "employeeId": "6730084",
        "name": "เลิศลักษณ์ มูลตา",
        "department": "บัญชี & การเงิน"
      },
      {
        "seatNo": 3,
        "employeeId": "6830062",
        "name": "ภารดา มัดศรี",
        "department": "ระบบคุณภาพ"
      },
      {
        "seatNo": 4,
        "employeeId": "4320187",
        "name": "ชฎาพร ประจันทร์ศรี",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "4920951",
        "name": "สมร ลาปราบ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6750001",
        "name": "สุจิตรา วรรณศิลป์",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "A3",
    "zone": "A",
    "rowNumber": 3,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830046",
        "name": "บุญฑิกา รามโกมุท",
        "department": "ขายในประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6520108",
        "name": "ภูริวัฒน์ พริ้งจำรัส",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6720025",
        "name": "อภิเดช บัวสุข",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 4,
        "employeeId": "4420221",
        "name": "จันทร์ทิพย์ อินทร์จันทร์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "4920996",
        "name": "จงจิตร ภูมิมาลา",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6750077",
        "name": "ภัทรภร ยอดแก้ว",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "A4",
    "zone": "A",
    "rowNumber": 4,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930030",
        "name": "กนิษฐา เสริมพงศ์",
        "department": "ขายในประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6520109",
        "name": "อภิชัย ยินดี",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6820008",
        "name": "อรอุมา ทองกาสี",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 4,
        "employeeId": "4520249",
        "name": "พนิดา สอนชา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5321493",
        "name": "พนัสดา ทองสี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6750097",
        "name": "สุกัญญา ฦาแรง",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "A5",
    "zone": "A",
    "rowNumber": 5,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730158",
        "name": "พลอยภคพร ชาติอุดมพันธ์",
        "department": "สนับสนุนการขายในประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6530055",
        "name": "สิรกรณ์ ภูมาศ",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6920075",
        "name": "สุรบดินทร์ จันทร์ปาน",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 4,
        "employeeId": "4820416",
        "name": "สนิท อัตถาชน",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5321666",
        "name": "อริสรา สงแดง",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6750108",
        "name": "ภรนันท์ สุนนท์",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "A6",
    "zone": "A",
    "rowNumber": 6,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930031",
        "name": "ภัทรนันฐ์ วงศ์กิติพรชัย",
        "department": "สนับสนุนการขายในประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6620096",
        "name": "อรรถวุฒิ เรืองไธสง",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6930013",
        "name": "วัชรากร ชัยดี",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 4,
        "employeeId": "4820457",
        "name": "ระเบียบ อัตถาชน",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5622345",
        "name": "น้ำฝน งากระโทก",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6750109",
        "name": "นิติพัฒน์ คำมาพันธ์",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "A7",
    "zone": "A",
    "rowNumber": 7,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930032",
        "name": "อัจจิมา รัตนชล",
        "department": "สนับสนุนการขายในประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6920095",
        "name": "ทิพย์รวี วงค์มาตร",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "5823165",
        "name": "สราวุธ วัลลา",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "4820716",
        "name": "นงนุช อัตถาชน",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5622615",
        "name": "ศุภวรรณ สูงเพีย",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6750115",
        "name": "พีรภาส แสนก่ำ",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "A8",
    "zone": "A",
    "rowNumber": 8,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930038",
        "name": "ปวิตร ปาเฉย",
        "department": "สนับสนุนการขายในประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6920096",
        "name": "ชนันท์ บัณฑิตไทย",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6022406",
        "name": "ขจรเกียรติ แสงจันทร์",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5121232",
        "name": "ลอองดาว ศิลป์ธนภรณ์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5723098",
        "name": "พรทิพย์ มงคลแสน",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730119",
        "name": "ธวัลกร ปรีชาศิลป์",
        "department": "การตลาด"
      }
    ]
  },
  {
    "code": "A9",
    "zone": "A",
    "rowNumber": 9,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730112",
        "name": "ภูวนาท ถาวงษ์กลาง",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6930017",
        "name": "ชื่นกมล พลพันธ์ขาง",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6222107",
        "name": "สุริยา คันทะพรม",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5121311",
        "name": "จันทร์เพ็ญ ชัยหานิตย์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5823157",
        "name": "จารุณี พยุงดี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730126",
        "name": "รุจิลักษณ์ เก่งธรา",
        "department": "ขายในประเทศ"
      }
    ]
  },
  {
    "code": "A10",
    "zone": "A",
    "rowNumber": 10,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6720020",
        "name": "อิสริยยศ จึงดำรงกิจ",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6930018",
        "name": "พู่กัน อินทร์อยู่",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6420130",
        "name": "อนุวัต ระบุตร",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5221393",
        "name": "ศรชัย ผิวขม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5922084",
        "name": "พรพิมล สุนทรพินิจ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6430024",
        "name": "สุธีรา ดีชื่น",
        "department": "ขายต่างประเทศ"
      }
    ]
  },
  {
    "code": "A11",
    "zone": "A",
    "rowNumber": 11,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6720034",
        "name": "พนิตพร พลอยประดับ",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6730065",
        "name": "จีราพร บุตรทา",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 3,
        "employeeId": "6530081",
        "name": "ธีระศักดิ์ เทพจั้ง",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5421963",
        "name": "บัณฑิตย์ ใจกระเสริม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5923342",
        "name": "ชุติญา มเริงไชย",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730127",
        "name": "ธิติมา เมืองวงษ์",
        "department": "ขายต่างประเทศ"
      }
    ]
  },
  {
    "code": "B1",
    "zone": "B",
    "rowNumber": 1,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730163",
        "name": "วิภาวี พงษ์ไชยกุล",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6820100",
        "name": "ณัฐพล แขนส่วย",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 3,
        "employeeId": "6620145",
        "name": "ชวลิต กองพันธุ์",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5421987",
        "name": "สมชิต แก่นจันทร์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6330010",
        "name": "สุภาวดี เมืองชน",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730174",
        "name": "มัชฌิมา นามมูลน้อย",
        "department": "ขายต่างประเทศ"
      }
    ]
  },
  {
    "code": "B2",
    "zone": "B",
    "rowNumber": 2,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6820092",
        "name": "จิรภรณ์ จันดาแสง",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "4420209",
        "name": "นฤมล ทะวะระ",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "6630001",
        "name": "สุรชัย สินแสง",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5522111",
        "name": "นรินทร์ ลีทะหาร",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6330012",
        "name": "กมล สมีดี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6620095",
        "name": "ณัฐญา ก้อยทอง",
        "department": "ประกันคุณภาพ"
      }
    ]
  },
  {
    "code": "B3",
    "zone": "B",
    "rowNumber": 3,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830009",
        "name": "นภัสราวดี บรรณาลัย",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "5321481",
        "name": "วิลาสินี ดัชถุยาวัตร",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "6820002",
        "name": "โชคมงคล เหล็กกลาง",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5722717",
        "name": "ปรีชา คำแย้ม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6330014",
        "name": "กิ่งแก้ว หล้าแก่น",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6222206",
        "name": "สมปอง พาสี",
        "department": "ย้อม"
      }
    ]
  },
  {
    "code": "B4",
    "zone": "B",
    "rowNumber": 4,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830060",
        "name": "กรกมล สุราวรรณ์",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "5321575",
        "name": "กฤษณา มณีวงษ์",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "4020081",
        "name": "ปาริชาติ ชำนาญไพร",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5923149",
        "name": "ไพลิน จันทาสี",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6530026",
        "name": "สุจิตตรา จำปาสี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730125",
        "name": "พรพิไล มหาวงศ์",
        "department": "บัญชี & การเงิน"
      }
    ]
  },
  {
    "code": "B5",
    "zone": "B",
    "rowNumber": 5,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920129",
        "name": "สาคเรศ มิตรภานนท์",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6730009",
        "name": "ช่อฟ้า ขาวภา",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "4820492",
        "name": "ปาริตตา สายเพีย",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5923274",
        "name": "สวัย คำแท่ง",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6630016",
        "name": "รัชวาลย์ เสคำพันธ์",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5622404",
        "name": "สุทิน ยืนยาว",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "B6",
    "zone": "B",
    "rowNumber": 6,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920130",
        "name": "สาธิต มิตรภานนท์",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6730069",
        "name": "ฐปนนท์ สุวรรณลี",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "5922024",
        "name": "นวลออง สูงเพีย",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "5930017",
        "name": "ลำจวน ศรีนอก",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720004",
        "name": "เอมอร จำปาทอง",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730122",
        "name": "หนูพร พลเหลา",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "B7",
    "zone": "B",
    "rowNumber": 7,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930035",
        "name": "จิราพิชญ์ ประนัดทา",
        "department": "ขายต่างประเทศ"
      },
      {
        "seatNo": 2,
        "employeeId": "6730128",
        "name": "พรพรรณ ผุโคตร",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "6222003",
        "name": "คำพันธ์ รักธรรม",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "6122540",
        "name": "สุกัญญา สีเล",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720005",
        "name": "สุพัฒตรา สากาลี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730120",
        "name": "ลำปราง ลีทอง",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "B8",
    "zone": "B",
    "rowNumber": 8,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930036",
        "name": "ฉัตรฑริกา พันนา",
        "department": "นำเข้าและจัดส่ง"
      },
      {
        "seatNo": 2,
        "employeeId": "6730178",
        "name": "สุนิสา ถินสถิตย์",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "6420020",
        "name": "ธวัชชัย กระแสร์",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "6222038",
        "name": "ทองไส หล้าอยู่",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720006",
        "name": "วรรณา ประชากุล",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6820026",
        "name": "ธนกร โชคเจริญ",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "B9",
    "zone": "B",
    "rowNumber": 9,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6930039",
        "name": "นนทวัฒน์ พิมพ์รส",
        "department": "นำเข้าและจัดส่ง"
      },
      {
        "seatNo": 2,
        "employeeId": "6920016",
        "name": "พรทิวา แพนชัยภูมิ",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "6520203",
        "name": "สุภาพร หาญนอก",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "6320021",
        "name": "วรรณดี สินโพธิ์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720008",
        "name": "กานดา หนูแท่น",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5823297",
        "name": "บรรเจิด ชาติชนบท",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "B10",
    "zone": "B",
    "rowNumber": 10,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6520016",
        "name": "วรารัตน์ จันทร์โฮม",
        "department": "ความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6920084",
        "name": "อรวรรณ สีด้วง",
        "department": "วางแผนการผลิต"
      },
      {
        "seatNo": 3,
        "employeeId": "6630027",
        "name": "สุมาลี ดงกระโทก",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "6320037",
        "name": "ณัฐนัน ภูชาดา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720018",
        "name": "ศรีอำพร ปัทธิปคุณ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6830008",
        "name": "สุทธิพงษ์ ถาปาลบุตร",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "B11",
    "zone": "B",
    "rowNumber": 11,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "3220012",
        "name": "จินตะนา ปัตตะ",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "4920875",
        "name": "อดิศร จำปาทอง",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6820015",
        "name": "ปริญญาวัติ คำน้อย",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 4,
        "employeeId": "6430020",
        "name": "สุมารี ฝ่ายสูน",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720055",
        "name": "จันทร์เพ็ญ ปัททิพคุณ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6730121",
        "name": "ครรชิต ทาจิตร์",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      }
    ]
  },
  {
    "code": "C1",
    "zone": "C",
    "rowNumber": 1,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6122508",
        "name": "อัมพร พิมทอง",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "4920940",
        "name": "อนุรักษ์ แถวเพีย",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6820130",
        "name": "ศรายุทธ์ ภู่ใหม่",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6520047",
        "name": "อุดมพร โนนพะยอม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720069",
        "name": "จันทร์เพ็ญ ตีกา",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5321566",
        "name": "ดรุณี ไกรวิทูร",
        "department": "บริหารผลตอบแทน"
      }
    ]
  },
  {
    "code": "C2",
    "zone": "C",
    "rowNumber": 2,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6820059",
        "name": "กรรณิการ์ หล้าบุตดี",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "5622650",
        "name": "วิจิตตา ฝ่ายสูน",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6920054",
        "name": "อนุชา เทสี",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6530058",
        "name": "อุไรวรรณ ธงชัย",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730056",
        "name": "อริศรา เลิศไทย",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6520170",
        "name": "สุนทร จูมวง",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      }
    ]
  },
  {
    "code": "C3",
    "zone": "C",
    "rowNumber": 3,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830051",
        "name": "แพรวพรรณ จันทร์ผอง",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "5722875",
        "name": "แสงสุรี เคนไธสง",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6820086",
        "name": "ไพโรจน์ นาน้อย",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6620130",
        "name": "แสงเทียน มานาง",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730060",
        "name": "ยุพาพร นามจำปา",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6930021",
        "name": "กุมาลิกา อุดทิพย์",
        "department": "สำนักงาน CEO"
      }
    ]
  },
  {
    "code": "C4",
    "zone": "C",
    "rowNumber": 4,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "5522208",
        "name": "ณัฐฌา คำสาริรักษ์",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "5923208",
        "name": "สมพร ธิรานนท์",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6920061",
        "name": "เจษฎาภรณ์ อนุคำ",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6630021",
        "name": "อาทิตย์ จันทะมุด",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730062",
        "name": "วราภรณ์ บุตรดี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "3920076",
        "name": "สมโพช มิ่งขวัญตา",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "C5",
    "zone": "C",
    "rowNumber": 5,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "5622460",
        "name": "พนิดา โพธิ์จันทร์",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6520156",
        "name": "ลัดดา งากระโทก",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "5823434",
        "name": "สุริยา ศรีปัญญา",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6720011",
        "name": "สุนิตรา แก้วทองแท้",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730066",
        "name": "กุลธิดา ตั้งกิจวัฒนา",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6330108",
        "name": "ศรชัย แก้วน้อย",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "C6",
    "zone": "C",
    "rowNumber": 6,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6330118",
        "name": "นุชจรี เทียบสี",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6520176",
        "name": "ศิริพร รูปสูง",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6222204",
        "name": "สมัช เค้ายาง",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6720030",
        "name": "นริศรา บุตรดี",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730067",
        "name": "อุไรพร ผาสม",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5723009",
        "name": "หฤษ เสนาจอหอ",
        "department": "ย้อม"
      }
    ]
  },
  {
    "code": "C7",
    "zone": "C",
    "rowNumber": 7,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6520126",
        "name": "ณัฐพงศ์ มาตย์วิเศษ",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6530083",
        "name": "พงศธร เสคำพันธ์",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6420120",
        "name": "กฤษณะ แดงมีศรี",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6730011",
        "name": "สแกวรรณ ปราบประจิตร",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730100",
        "name": "ศักดิ์ดา ชูเนตร",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5823411",
        "name": "รำไพร ไชยศรี",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "C8",
    "zone": "C",
    "rowNumber": 8,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6620045",
        "name": "สุชานาถ เพชรโมกุล",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6620108",
        "name": "เกียรติยศ ศรีวงษ์",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6520056",
        "name": "คมสัน สะเดา",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6730012",
        "name": "ละมุด สอนชา (พันธุ์ชู)",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730102",
        "name": "วุฒิชัย ใสโศก",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5823439",
        "name": "นกน้อย บุญลือ",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "C9",
    "zone": "C",
    "rowNumber": 9,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920132",
        "name": "ธนากร ศิริวราดร",
        "department": "สำนักงาน CEO"
      },
      {
        "seatNo": 2,
        "employeeId": "6730053",
        "name": "สุพัตรา ศรีพุทธา",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6520060",
        "name": "จิรศักดิ์ สุวรรณหงษ์",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6730013",
        "name": "จีรภา ชัยวัฒนประภา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730169",
        "name": "ชราวุฒิ บัวสิม",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6320046",
        "name": "ศรีประจันทร์ บุตรโชติ",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "C10",
    "zone": "C",
    "rowNumber": 10,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730003",
        "name": "ณรงค์ สุระศรี",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6820024",
        "name": "วาธี ศรีภา",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6520136",
        "name": "สุทิน เสาร์โอบอ้อม",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6730029",
        "name": "ปรีชา งอนเช่ง",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6830056",
        "name": "ชุติมา สีถาพล",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6530075",
        "name": "ศรีไพร ประชุมแดง",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "C11",
    "zone": "C",
    "rowNumber": 11,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730005",
        "name": "ฐิติวัสส์ จันทนากร",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6820116",
        "name": "ธงชัย ประมังคะตา",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6620044",
        "name": "อานัน คำเหลือ",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6730038",
        "name": "เบญจมาศ คำหอม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6920057",
        "name": "สุทัศน์ ผลว่า",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6122714",
        "name": "บัวเงิน สูงเพีย",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "D1",
    "zone": "D",
    "rowNumber": 1,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6820115",
        "name": "สรวุฒิ ผาบชมภู",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6920114",
        "name": "มีนา ผาณิตพันธ์",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6620050",
        "name": "ศิริวัฒน์ วงษ์ษา",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6730150",
        "name": "ไพโรจน์ บุตรแสน",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6920074",
        "name": "รัตนาวดี ศรีณรงค์",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6620133",
        "name": "ทิพย์วรรณ์ วิชัยคำมาตย์",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "D2",
    "zone": "D",
    "rowNumber": 2,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830032",
        "name": "สุวิมล โอบอ้อม",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6920120",
        "name": "รัฐพงศ์ สมสัย",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6620146",
        "name": "ทศวรรษ เทือกเพีย",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820029",
        "name": "อรณี จินดาจิตร์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6930033",
        "name": "ชไมพร แก่นจันทร์",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6820007",
        "name": "นฤมล มาศรี",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "D3",
    "zone": "D",
    "rowNumber": 3,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830038",
        "name": "ปติมา ทีหอคำ",
        "department": "เตรียมการผลิต"
      },
      {
        "seatNo": 2,
        "employeeId": "6122572",
        "name": "ศราวุธ มีเงิน",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6820001",
        "name": "ศรัญญู เทศนะ",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820047",
        "name": "ภัทธรานิษฐ์ เจริญหล้า",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "4820571",
        "name": "พิเชษฐ์ งาเกาะ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6820009",
        "name": "ศุภลักษ ป้องทัพไทย",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "D4",
    "zone": "D",
    "rowNumber": 4,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6530071",
        "name": "ภาคินัย เมืองสอน",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 2,
        "employeeId": "6730070",
        "name": "โยธิน ป้องปาน",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6820041",
        "name": "พิบูลวัฒน์ พุ่มพวง",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820074",
        "name": "ณัฐพงษ์ สมกำดัด",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5922124",
        "name": "ไสว ฉวีวงศ์",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "3620042",
        "name": "อรุณี รัตนพร",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "D5",
    "zone": "D",
    "rowNumber": 5,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6630014",
        "name": "ศิโรรัตน์ นิ้วทอง",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 2,
        "employeeId": "5321570",
        "name": "กาญจนา ตั้งกิจวัฒนา",
        "department": "บริหารผลตอบแทน"
      },
      {
        "seatNo": 3,
        "employeeId": "6820042",
        "name": "สุริยา หินกอง",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820077",
        "name": "ชนสรณ์ ศรีเทพ",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730103",
        "name": "ธรรมนูญ คามวุฒิ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5522135",
        "name": "อัครพงศ์ ศรีธรราษฎร์",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "D6",
    "zone": "D",
    "rowNumber": 6,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920046",
        "name": "กัญญารัตน์ แสนมา",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 2,
        "employeeId": "6930026",
        "name": "กัณฐาภรณ์ ศรีแก้ว",
        "department": "บริหารผลตอบแทน"
      },
      {
        "seatNo": 3,
        "employeeId": "6920062",
        "name": "บุญฤทธิ์ มาระตะบุตร",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820081",
        "name": "ปาริชาติ โกยชัย",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720063",
        "name": "วิวัฒน์ วงษ์ชารี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "3520033",
        "name": "ประไพร จุกแก้ว",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "D7",
    "zone": "D",
    "rowNumber": 7,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730075",
        "name": "ทิพรัตน์ แสนก่ำ",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 2,
        "employeeId": "6920090",
        "name": "สรวิศ ลออภักตร์",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 3,
        "employeeId": "6920118",
        "name": "ธนวัฒน์ โนนพยอม",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820105",
        "name": "จิราภรณ์ สุดใด",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6920097",
        "name": "วสุ วงษ์ชารี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "3920079",
        "name": "วงเดือน พวงจำปา",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "D8",
    "zone": "D",
    "rowNumber": 8,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6530047",
        "name": "นันทวุฒิ พันรังกา",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 2,
        "employeeId": "6720058",
        "name": "หทัยทิพย์ สาพิน",
        "department": "ระบบคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6920126",
        "name": "อภิวัฒน์ ฬานันท์",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820110",
        "name": "จิรายุทธ งามน้ำเงิน",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "4420225",
        "name": "สายันต์ พานะ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "4720337",
        "name": "ประมวญ ขาวจันอัด",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "D9",
    "zone": "D",
    "rowNumber": 9,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6830043",
        "name": "วิลาวรรณ ศีลากลาง",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 2,
        "employeeId": "6820131",
        "name": "บุรินทร์ วงศ์ศรี",
        "department": "ระบบคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6920128",
        "name": "จักกฤษณ์ ดีมา",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820117",
        "name": "ชไมพร โสภา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6122553",
        "name": "หนูจีน สงแดง",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5421850",
        "name": "วันเฉลิม สุขสวัสดิ์",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "D10",
    "zone": "D",
    "rowNumber": 10,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "5922095",
        "name": "อรุโณทัย ทองรักษ์",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 2,
        "employeeId": "6530064",
        "name": "วิชุดา ณ ร้อยเอ็ด",
        "department": "สำนักงาน CEO"
      },
      {
        "seatNo": 3,
        "employeeId": "6920131",
        "name": "สุภัทร์ คำมาตย์",
        "department": "ย้อม"
      },
      {
        "seatNo": 4,
        "employeeId": "6820119",
        "name": "สุรีรัตน์ สันหนัง",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6320041",
        "name": "พิจิตร บุญเทพ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "5923172",
        "name": "อระยาณี นาชิน",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "D11",
    "zone": "D",
    "rowNumber": 11,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6330103",
        "name": "รัตน์ชนน โยมา",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 2,
        "employeeId": "6820023",
        "name": "วิภาวี หนูพิศ",
        "department": "สำนักงาน CEO"
      },
      {
        "seatNo": 3,
        "employeeId": "6920105",
        "name": "ณัฐพงศ์ คนเล็ก",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6820121",
        "name": "อรุณศรี ดวงพิมต้น",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6330053",
        "name": "เสกสรรญ์ สายเพีย",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6330018",
        "name": "ปรารถนา ละบุตร",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "E1",
    "zone": "E",
    "rowNumber": 1,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6820060",
        "name": "กมลวรรณ ชีกว้าง",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 2,
        "employeeId": "6920082",
        "name": "กัญญาพรภัทร์ ดาทอง",
        "department": "สำนักงาน CEO"
      },
      {
        "seatNo": 3,
        "employeeId": "6330074",
        "name": "บุญมา บัวใหญ่รักษา",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920006",
        "name": "พวงผกา สีสะกูล",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730071",
        "name": "วิชิต บุญเสริม",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6330091",
        "name": "บัวไข หงษ์อาจ",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "E2",
    "zone": "E",
    "rowNumber": 2,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920001",
        "name": "ณรงฤทธิ์ ผิวขม",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6810006",
        "name": "พิมพ์วดี บำเพ็ญทาน",
        "department": "ขายในประเทศ"
      },
      {
        "seatNo": 3,
        "employeeId": "6330093",
        "name": "ธวัชชัย นูเร",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920070",
        "name": "วิยะดา ดีมา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730072",
        "name": "อดุลย์ ทองกาสี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6830044",
        "name": "ลัดดา เทียงเลา",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "E3",
    "zone": "E",
    "rowNumber": 3,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6820068",
        "name": "กรวิชญ์ กอนเชื้อ",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6830047",
        "name": "ปภาดา วุฒิธรรมรักษ์",
        "department": "ขายในประเทศ"
      },
      {
        "seatNo": 3,
        "employeeId": "6420030",
        "name": "ชุมทอง แสงจันทร์",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920079",
        "name": "ยุพาวรรณ นัสดา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6930009",
        "name": "สงกรานต์ เชื้อดี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 6,
        "employeeId": "6920080",
        "name": "สุนันทา เมืองขวา",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "E4",
    "zone": "E",
    "rowNumber": 4,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920034",
        "name": "ดรุณี เพ็ชรคุ้ม",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6930034",
        "name": "ทัศวิน ไตรทอง",
        "department": "ขายในประเทศ"
      },
      {
        "seatNo": 3,
        "employeeId": "4920973",
        "name": "ดารา สุ่มคำ",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920103",
        "name": "รัชดาพร พุ่มทะเล",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6920111",
        "name": "กิตติพงษ์ สีลา",
        "department": "วิศวกรรมกระบวนการและควบคุมคุณภาพ"
      },
      {
        "seatNo": 6,
        "employeeId": "6920121",
        "name": "อมร เนียมชัยภูมิ",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "E5",
    "zone": "E",
    "rowNumber": 5,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920035",
        "name": "กมลทิพย์ บรรยงค์",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6620019",
        "name": "ธันยทร ฉลาดกิจศิริกุล",
        "department": "การตลาด"
      },
      {
        "seatNo": 3,
        "employeeId": "5622660",
        "name": "มนัสชนก วรรณศิริ",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920104",
        "name": "วันเฉลิม พรมษา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6720002",
        "name": "สรัน ใสบัน",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6420112",
        "name": "พรทิพย์ สายบุดดี",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      }
    ]
  },
  {
    "code": "E6",
    "zone": "E",
    "rowNumber": 6,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920037",
        "name": "ณฐกร ปัฏชาศรี",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "5622437",
        "name": "สมจิตร คงพิลา",
        "department": "นำเข้าและจัดส่ง"
      },
      {
        "seatNo": 3,
        "employeeId": "5923189",
        "name": "นิยม วงเวียน",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920122",
        "name": "วนิศรา ภูฮาด",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6830037",
        "name": "ปาณลวัชร์ เมินเมือง",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "4920769",
        "name": "กิ่งผกา ศิริวราดร",
        "department": "นำเข้าและจัดส่ง"
      }
    ]
  },
  {
    "code": "E7",
    "zone": "E",
    "rowNumber": 7,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920039",
        "name": "สิริลักษณ์ สมอดง",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6330008",
        "name": "ไคเฉียง แซ่ต้วน",
        "department": "นำเข้าและจัดส่ง"
      },
      {
        "seatNo": 3,
        "employeeId": "5923196",
        "name": "นิรัญ ประชุมแดง",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920125",
        "name": "กรกมล รสโสดา",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "5722680",
        "name": "ปิยะ วรรณศรี",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6930037",
        "name": "กฤษณะพงษ์ โอษฐยิ้มพราย",
        "department": "เตรียมการผลิต"
      }
    ]
  },
  {
    "code": "E8",
    "zone": "E",
    "rowNumber": 8,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920044",
        "name": "รินรดา พวงชน",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6920058",
        "name": "สำราญ ละครคิด",
        "department": "นำเข้าและจัดส่ง"
      },
      {
        "seatNo": 3,
        "employeeId": "6022392",
        "name": "รัศมี พลโยธา",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "4920930",
        "name": "ประเชิญ นิลแก้ว",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6530014",
        "name": "สยาม ผุยตาดทอง",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "4020098",
        "name": "สมจิต แอแป",
        "department": "เตรียมการผลิต"
      }
    ]
  },
  {
    "code": "E9",
    "zone": "E",
    "rowNumber": 9,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920076",
        "name": "จิดาภา พิมพ์ทอง",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6630019",
        "name": "วรวุฒิ แก่นท้าว",
        "department": "ประกันคุณภาพ"
      },
      {
        "seatNo": 3,
        "employeeId": "6330100",
        "name": "สมควร รัตนจันทร์",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6420084",
        "name": "กิตติชัย สินเธาว์",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6530049",
        "name": "สุระภร รุ่นศรี",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6620134",
        "name": "ธนชัย จันทะคาม",
        "department": "เตรียมการผลิต"
      }
    ]
  },
  {
    "code": "E10",
    "zone": "E",
    "rowNumber": 10,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6720052",
        "name": "ภูวเดช นาคดวงเกษมศรี",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "3620043",
        "name": "มัจฉา ภักชัย",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 3,
        "employeeId": "6430030",
        "name": "จินตนา ผังดี",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6730055",
        "name": "ยุรนันท์ แก้วน้อย",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730098",
        "name": "ชูศักดิ์ ทุมพัง",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "4120129",
        "name": "สันนิวาท วงษ์โยธา",
        "department": "ประกันคุณภาพ"
      }
    ]
  },
  {
    "code": "E11",
    "zone": "E",
    "rowNumber": 11,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730137",
        "name": "จิรยุทธ เหล่ามาลา",
        "department": "ย้อม"
      },
      {
        "seatNo": 2,
        "employeeId": "6122546",
        "name": "นวอร ไชยวิเศษ",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 3,
        "employeeId": "6530085",
        "name": "สุดารัตน์ สอนวงษ์",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920015",
        "name": "อภิวัฒน์ อาญาเมือง",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6730110",
        "name": "ธนวัฒน์ ผ่องแผ้ว",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6420037",
        "name": "เอื้อ มาศรี",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      }
    ]
  },
  {
    "code": "F1",
    "zone": "F",
    "rowNumber": 1,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6420143",
        "name": "อรทัย ใจแน่น",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "6920012",
        "name": "สุทธิศักดิ์ จันทุม",
        "department": "ย้อม"
      },
      {
        "seatNo": 3,
        "employeeId": "6630029",
        "name": "นริษา อัตถาชน",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920027",
        "name": "วิชิต อินพวง",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6830039",
        "name": "มาลัย นูเร",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "5723059",
        "name": "ขวัญตา ภูเขียวคาม",
        "department": "บัญชี & การเงิน"
      }
    ]
  },
  {
    "code": "F2",
    "zone": "F",
    "rowNumber": 2,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730088",
        "name": "พรภิมล เครือเนตร",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "5922064",
        "name": "ประเวช กองนาง",
        "department": "ย้อม"
      },
      {
        "seatNo": 3,
        "employeeId": "6630030",
        "name": "ปัทมาภรณ์ พรสุเทพ",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920101",
        "name": "เฉลิมพล เดชบุรัม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6830048",
        "name": "ชณัชมล จันทะวงษ์",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6330002",
        "name": "ปนัดดา แผ่นคำ",
        "department": "บัญชี & การเงิน"
      }
    ]
  },
  {
    "code": "F3",
    "zone": "F",
    "rowNumber": 3,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730089",
        "name": "ทิพย์ธาดา ดั่นเจริญ",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "6820124",
        "name": "อธิพงษ์ มิสา",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6630031",
        "name": "ณัฐลดา ชูเกตุ",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6420018",
        "name": "จีรศักดิ์ โทโม",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6830053",
        "name": "เพิ่มพูล โนนทิง",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6830055",
        "name": "ปิยะมาศ โมมะเกือ",
        "department": "บัญชี & การเงิน"
      }
    ]
  },
  {
    "code": "F4",
    "zone": "F",
    "rowNumber": 4,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6420036",
        "name": "ณัฐภาส เสนาสิงห์",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "3420025",
        "name": "ประยูร แก้วน้อย",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6730043",
        "name": "สาวิตรี ยุซิ",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6530019",
        "name": "พัฒนศักดิ์ ริเริ่มสกุล",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6920059",
        "name": "พิมพ์ทอง สุขดี",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6630013",
        "name": "สุภาภรณ์ พรมจ้าย",
        "department": "บัญชี & การเงิน"
      }
    ]
  },
  {
    "code": "F5",
    "zone": "F",
    "rowNumber": 5,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6720013",
        "name": "คณิน โจมทา",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "3420027",
        "name": "นภัสนันท์ เมืองขวา",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6730045",
        "name": "วนิดา จันทร์รังศรี",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6630017",
        "name": "วรวุฒิ ป่าเขือ",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6920127",
        "name": "สันติ สินโพธิ์",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6920036",
        "name": "วินัย อุทัยแสน",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "F6",
    "zone": "F",
    "rowNumber": 6,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730092",
        "name": "ปราโมทย์ วงค์พิมล",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "5923266",
        "name": "มณีรัต อ่อนสาท้าว",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "6920043",
        "name": "ทรรศนะ ภูมิพัฒน์",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6820129",
        "name": "พีรวิชญ์ อมูลราช",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6930022",
        "name": "สรายุทธ สายเพีย",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6022112",
        "name": "อำนาจ สาเจริญ",
        "department": "ทอ"
      }
    ]
  },
  {
    "code": "F7",
    "zone": "F",
    "rowNumber": 7,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6820013",
        "name": "วันชนะ อ่อนผึ้ง",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "6620131",
        "name": "ละมัย ฝ่ายสูนย์",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "3920066",
        "name": "ละมัย หัสโร",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "6920068",
        "name": "วุฒิชัย หนูแท่น",
        "department": "ทอ"
      },
      {
        "seatNo": 5,
        "employeeId": "6620109",
        "name": "อ้อยทิพย์ สริมา",
        "department": "วิจัยและพัฒนาผลิตภัณฑ์"
      },
      {
        "seatNo": 6,
        "employeeId": "6330024",
        "name": "วระวัต คนบุญ",
        "department": "เลย์กาวและเชียริ่ง"
      }
    ]
  },
  {
    "code": "F8",
    "zone": "F",
    "rowNumber": 8,
    "capacity": 5,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6920003",
        "name": "อัสนี อินทรประสิทธิ์",
        "department": "เทคโนโลยีสารสนเทศ/จัดซื้อ"
      },
      {
        "seatNo": 2,
        "employeeId": "6920094",
        "name": "ประดิษฐ บุรี",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "3920067",
        "name": "อรุณี มิ่งขวัญตา",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "3320018",
        "name": "ทองใบ ฝ่ายสุนย์",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 5,
        "employeeId": "6750040",
        "name": "ศรัญ ยมณี",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "F9",
    "zone": "F",
    "rowNumber": 9,
    "capacity": 5,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "5723070",
        "name": "สุรีรัตน์ ชาวโพธิ์",
        "department": "บัญชี & การเงิน"
      },
      {
        "seatNo": 2,
        "employeeId": "6330099",
        "name": "พัทยา จันทร์ศรี",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "3920070",
        "name": "ทองไสย์ บัวศรี",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "4020085",
        "name": "สุเนตร จงกลาง",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 5,
        "employeeId": "6750099",
        "name": "ธนากร นาพยับ",
        "department": "เตรียมวัตถุดิบ"
      }
    ]
  },
  {
    "code": "F10",
    "zone": "F",
    "rowNumber": 10,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6222129",
        "name": "นุชรินทร์ สุวรรณโสภา",
        "department": "บัญชี & การเงิน"
      },
      {
        "seatNo": 2,
        "employeeId": "4820687",
        "name": "กิตติพงศ์ ลีลาศสง่างาม",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "4120112",
        "name": "อังสุมาริน ผาณิตพันธ์",
        "department": "ทอ"
      },
      {
        "seatNo": 4,
        "employeeId": "4220150",
        "name": "เชาวนี ชนยุทธ",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 5,
        "employeeId": "6750117",
        "name": "อนุทิศ สินเธาว์",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 6,
        "employeeId": "6630045",
        "name": "ปนัดดา แก้วศรีบุตร",
        "department": "บัญชี & การเงิน"
      }
    ]
  },
  {
    "code": "F11",
    "zone": "F",
    "rowNumber": 11,
    "capacity": 6,
    "seats": [
      {
        "seatNo": 1,
        "employeeId": "6730090",
        "name": "สุทิศ สังพิมพ์",
        "department": "พัฒนาบุคลากรและแรงงานสัมพันธ์"
      },
      {
        "seatNo": 2,
        "employeeId": "4120122",
        "name": "วารุณี คำแย้ม",
        "department": "ทอ"
      },
      {
        "seatNo": 3,
        "employeeId": "4820474",
        "name": "อนงลักษณ์ หงษี",
        "department": "เลย์กาวและเชียริ่ง"
      },
      {
        "seatNo": 4,
        "employeeId": "6750118",
        "name": "พัชรพร ประจันตะเสน",
        "department": "เตรียมวัตถุดิบ"
      },
      {
        "seatNo": 5,
        "employeeId": null,
        "note": "ว่าง (เดิมซ้ำกับรหัส 3920067 อรุณี มิ่งขวัญตา)"
      },
      {
        "seatNo": 6,
        "employeeId": null,
        "note": "ว่าง (เดิมซ้ำกับรหัส 3320018 ทองใบ ฝ่ายสุนย์)"
      }
    ]
  }
];
