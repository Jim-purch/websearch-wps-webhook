import type { Token } from '@/types'

export type DemoColumnKey =
    | 'OE号'
    | '配件名称'
    | '品牌'
    | '适配车型'
    | '单价(USD)'
    | '库存数量'
    | '所在仓库'
    | '更新时间'

export const DEMO_COLUMNS: DemoColumnKey[] = [
    'OE号',
    '配件名称',
    '品牌',
    '适配车型',
    '单价(USD)',
    '库存数量',
    '所在仓库',
    '更新时间',
]

export interface DemoPartRow {
    id: string
    OE号: string
    配件名称: string
    品牌: string
    适配车型: string
    '单价(USD)': number
    库存数量: number
    所在仓库: string
    更新时间: string
}

export interface DemoSheet {
    id: string
    tokenId: string
    tokenName: string
    platform: 'wps' | 'gsheet'
    sheetName: string
    description: string
    rows: DemoPartRow[]
}

export type DemoMatchOp = 'Contains' | 'Equals' | 'BeginWith'

export interface DemoCriteriaCondition {
    id: string
    column: DemoColumnKey
    op: DemoMatchOp
    value: string
    clean: boolean
}

export interface DemoBatchQueryItem {
    queryId: string
    rawValue: string
}

export interface DemoSheetResult {
    sheetId: string
    tokenId: string
    tokenName: string
    platform: 'wps' | 'gsheet'
    sheetName: string
    criteriaSummary: string
    mode: 'criteria' | 'batch'
    rows: Array<DemoPartRow & { _BatchQueryID?: string; _MatchedQuery?: string }>
    allQueryItems?: DemoBatchQueryItem[]
    matchedQueryIds?: string[]
    notFoundItems?: DemoBatchQueryItem[]
}

export const DEMO_TOKENS: Token[] = [
    {
        id: 'demo-token-wps-master',
        user_id: 'demo-sandbox-user',
        name: '汽配报价主表 (WPS 智能表格)',
        token_value: 'demo_wps_readonly_token_2026_a9f3e1',
        description: '德系/日系汽配标准报价单与国内保税仓现货（模拟 WPS AirScript）',
        webhook_url: 'https://www.kdocs.cn/api/v3/ide/file/demo_parts_price_master/script/V2-demo/sync_task',
        is_active: true,
        created_at: '2026-01-15T08:00:00Z',
        updated_at: '2026-03-01T10:30:00Z',
    },
    {
        id: 'demo-token-gsheet-overseas',
        user_id: 'demo-sandbox-user',
        name: '海外仓实时库存表 (Google Sheets)',
        token_value: 'demo_gsheet_readonly_token_2026_c7b2d4',
        description: '北美 & 欧洲海外仓实时 SKU 库存与到岸参考价（模拟 Google Sheets）',
        webhook_url: 'gsheet://1DemoGoogleSheetAutoPartsInventory2026',
        is_active: true,
        created_at: '2026-01-20T09:15:00Z',
        updated_at: '2026-03-01T11:00:00Z',
    },
]

const WPS_GERMAN_ROWS: DemoPartRow[] = [
    {
        id: 'wps-g-01',
        OE号: '1K0698151F',
        配件名称: '前刹车片套装 (陶瓷静音版)',
        品牌: 'Bosch',
        适配车型: '大众高尔夫6/7 / 奥迪A3 / 速腾',
        '单价(USD)': 28.5,
        库存数量: 420,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 09:20',
    },
    {
        id: 'wps-g-02',
        OE号: '1K0615301AA',
        配件名称: '前通风刹车盘 (312mm 涂层防锈)',
        品牌: 'Brembo',
        适配车型: '大众迈腾 B7/B8 / 途观 / 帕萨特',
        '单价(USD)': 54.0,
        库存数量: 185,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 09:20',
    },
    {
        id: 'wps-g-03',
        OE号: '1K0407151AC',
        配件名称: '前左悬挂下摆臂 (含球头衬套)',
        品牌: 'TRW',
        适配车型: '大众高尔夫6 / 斯柯达明锐 / 途安',
        '单价(USD)': 46.8,
        库存数量: 132,
        所在仓库: '宁波港仓',
        更新时间: '2026-02-28 17:45',
    },
    {
        id: 'wps-g-04',
        OE号: '06L115562B',
        配件名称: 'EA888 三代机油滤清器',
        品牌: 'MANN-FILTER',
        适配车型: '奥迪A4L / Q5L / 大众途昂 2.0T',
        '单价(USD)': 7.2,
        库存数量: 1680,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 10:05',
    },
    {
        id: 'wps-g-05',
        OE号: '06H905115B',
        配件名称: '红头高性能点火线圈',
        品牌: 'Bosch',
        适配车型: '奥迪A4 / A6L / 大众CC EA888',
        '单价(USD)': 19.6,
        库存数量: 640,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 08:40',
    },
    {
        id: 'wps-g-06',
        OE号: '34116858652',
        配件名称: '前轮刹车片 (带磨损传感器接口)',
        品牌: 'Brembo',
        适配车型: '宝马3系 F30/F35 / 4系 F32',
        '单价(USD)': 44.5,
        库存数量: 290,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 09:50',
    },
    {
        id: 'wps-g-07',
        OE号: '34216873093',
        配件名称: '后轮低粉尘刹车片套装',
        品牌: 'TRW',
        适配车型: '宝马5系 G30 / X3 G01',
        '单价(USD)': 36.2,
        库存数量: 215,
        所在仓库: '宁波港仓',
        更新时间: '2026-02-28 16:10',
    },
    {
        id: 'wps-g-08',
        OE号: '11428575211',
        配件名称: 'B48/B58 发动机机油滤芯',
        品牌: 'Mahle',
        适配车型: '宝马3系 G20 / 5系 G30 / X3',
        '单价(USD)': 8.9,
        库存数量: 980,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 10:12',
    },
    {
        id: 'wps-g-09',
        OE号: 'A0004209800',
        配件名称: '前制动蹄片总成 (原厂配方)',
        品牌: 'Bosch',
        适配车型: '奔驰C级 W205 / GLC X253',
        '单价(USD)': 49.0,
        库存数量: 310,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 09:30',
    },
    {
        id: 'wps-g-10',
        OE号: 'A2742000715',
        配件名称: '电子节温器总成 (含温度传感器)',
        品牌: 'Mahle',
        适配车型: '奔驰C200 / E260 / GLC260 M274',
        '单价(USD)': 62.5,
        库存数量: 94,
        所在仓库: '上海保税仓',
        更新时间: '2026-02-27 14:20',
    },
    {
        id: 'wps-g-11',
        OE号: '4G0615301K',
        配件名称: '前打孔通风刹车盘 (345mm)',
        品牌: 'Brembo',
        适配车型: '奥迪A6L C7 / A7 / Q5',
        '单价(USD)': 68.0,
        库存数量: 145,
        所在仓库: '宁波港仓',
        更新时间: '2026-03-01 08:55',
    },
    {
        id: 'wps-g-12',
        OE号: '8K0407693AD',
        配件名称: '前左弯曲控制臂 (铝合金)',
        品牌: 'ZF Lemförder',
        适配车型: '奥迪A4L B8 / A5 / Q5',
        '单价(USD)': 58.4,
        库存数量: 112,
        所在仓库: '上海保税仓',
        更新时间: '2026-02-28 19:00',
    },
    {
        id: 'wps-g-13',
        OE号: '5Q0413031FN',
        配件名称: '前减震器总成 (充气液压)',
        品牌: 'Sachs',
        适配车型: '大众高尔夫7 / 途观L / 奥迪A3 MQB',
        '单价(USD)': 52.0,
        库存数量: 176,
        所在仓库: '宁波港仓',
        更新时间: '2026-03-01 09:10',
    },
    {
        id: 'wps-g-14',
        OE号: '04E129620A',
        配件名称: 'EA211 空气滤清器',
        品牌: 'MANN-FILTER',
        适配车型: '大众朗逸 / 速腾 / 宝来 1.4T',
        '单价(USD)': 6.8,
        库存数量: 1420,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 10:00',
    },
    {
        id: 'wps-g-15',
        OE号: '03L198119F',
        配件名称: '正时皮带修理包 (含张紧轮惰轮)',
        品牌: 'Continental',
        适配车型: '大众途观 / 帕萨特 / 奥迪A3 2.0 TDI',
        '单价(USD)': 79.5,
        库存数量: 88,
        所在仓库: '上海保税仓',
        更新时间: '2026-02-28 15:30',
    },
]

const WPS_JAPANESE_ROWS: DemoPartRow[] = [
    {
        id: 'wps-j-01',
        OE号: '04465-33450',
        配件名称: '前轮陶瓷刹车片套装',
        品牌: 'Aisin',
        适配车型: '丰田凯美瑞 / 雷克萨斯ES250 / 亚洲龙',
        '单价(USD)': 26.8,
        库存数量: 510,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 09:40',
    },
    {
        id: 'wps-j-02',
        OE号: '04465-42180',
        配件名称: '前刹车片 (重型耐磨版)',
        品牌: 'Brembo',
        适配车型: '丰田RAV4 荣放 / 威兰达 / 汉兰达',
        '单价(USD)': 31.5,
        库存数量: 340,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 09:40',
    },
    {
        id: 'wps-j-03',
        OE号: '90915-YZZD2',
        配件名称: '旋装式机油滤清器',
        品牌: 'Denso',
        适配车型: '丰田凯美瑞 / 汉兰达 / 普拉多',
        '单价(USD)': 4.6,
        库存数量: 2450,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 10:15',
    },
    {
        id: 'wps-j-04',
        OE号: '90919-01253',
        配件名称: '双铱金长效火花塞 (SC20HR11)',
        品牌: 'Denso',
        适配车型: '丰田卡罗拉 / 雷凌 / 普锐斯 1.8L',
        '单价(USD)': 7.8,
        库存数量: 1890,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 09:05',
    },
    {
        id: 'wps-j-05',
        OE号: '17801-21050',
        配件名称: '高流量空气滤清器',
        品牌: 'MANN-FILTER',
        适配车型: '丰田卡罗拉 / RAV4 / 威驰',
        '单价(USD)': 5.9,
        库存数量: 1320,
        所在仓库: '广州白云仓',
        更新时间: '2026-02-28 18:10',
    },
    {
        id: 'wps-j-06',
        OE号: '45022-T2G-A00',
        配件名称: '前轮静音刹车片',
        品牌: 'Bosch',
        适配车型: '本田雅阁9代/10代 / 思铂睿',
        '单价(USD)': 27.4,
        库存数量: 390,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 09:25',
    },
    {
        id: 'wps-j-07',
        OE号: '15400-RTA-003',
        配件名称: '原厂规格机油滤清器',
        品牌: 'Mahle',
        适配车型: '本田思域 / CR-V / 雅阁 / 飞度',
        '单价(USD)': 4.9,
        库存数量: 2100,
        所在仓库: '宁波港仓',
        更新时间: '2026-03-01 10:00',
    },
    {
        id: 'wps-j-08',
        OE号: '12290-5A2-A01',
        配件名称: '激光铱金火花塞 (DILKAR7G11GS)',
        品牌: 'NGK',
        适配车型: '本田雅阁 2.4L / 奥德赛 / CR-V',
        '单价(USD)': 9.4,
        库存数量: 1120,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 09:55',
    },
    {
        id: 'wps-j-09',
        OE号: '48510-06A30',
        配件名称: '前右 Excel-G 氮气减震器',
        品牌: 'KYB',
        适配车型: '丰田凯美瑞 7代/8代',
        '单价(USD)': 48.0,
        库存数量: 165,
        所在仓库: '宁波港仓',
        更新时间: '2026-02-28 16:40',
    },
    {
        id: 'wps-j-10',
        OE号: 'D1060-JA00A',
        配件名称: '前轮陶瓷刹车片套装',
        品牌: 'TRW',
        适配车型: '日产天籁 / 轩逸 / 奇骏',
        '单价(USD)': 24.5,
        库存数量: 470,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 08:50',
    },
    {
        id: 'wps-j-11',
        OE号: '22448-ED000',
        配件名称: '独立高压点火线圈',
        品牌: 'Denso',
        适配车型: '日产轩逸 / 逍客 / 奇骏 2.0L',
        '单价(USD)': 18.2,
        库存数量: 530,
        所在仓库: '广州白云仓',
        更新时间: '2026-02-28 17:15',
    },
    {
        id: 'wps-j-12',
        OE号: '16100-39466',
        配件名称: '发动机冷却水泵总成 (含垫片)',
        品牌: 'Aisin',
        适配车型: '丰田凯美瑞 2.5L / RAV4 / 汉兰达',
        '单价(USD)': 39.0,
        库存数量: 204,
        所在仓库: '上海保税仓',
        更新时间: '2026-03-01 09:35',
    },
    {
        id: 'wps-j-13',
        OE号: '87139-0N010',
        配件名称: 'PM2.5 活性炭空调滤清器',
        品牌: 'Bosch',
        适配车型: '丰田全系 / 雷克萨斯 ES / RX / 斯巴鲁',
        '单价(USD)': 6.4,
        库存数量: 1750,
        所在仓库: '广州白云仓',
        更新时间: '2026-03-01 10:20',
    },
]

const GSHEET_NA_ROWS: DemoPartRow[] = [
    {
        id: 'gs-na-01',
        OE号: '1K0698151F',
        配件名称: 'Front Ceramic Brake Pad Set',
        品牌: 'Bosch',
        适配车型: 'VW Golf MK6/MK7 / Jetta / Audi A3',
        '单价(USD)': 34.9,
        库存数量: 148,
        所在仓库: '洛杉矶仓 (LAX)',
        更新时间: '2026-03-01 10:45',
    },
    {
        id: 'gs-na-02',
        OE号: '04465-33450',
        配件名称: 'Front Brake Pad Kit (Low-Dust Ceramic)',
        品牌: 'Aisin',
        适配车型: 'Toyota Camry / Avalon / Lexus ES350',
        '单价(USD)': 32.5,
        库存数量: 265,
        所在仓库: '洛杉矶仓 (LAX)',
        更新时间: '2026-03-01 10:45',
    },
    {
        id: 'gs-na-03',
        OE号: '34116858652',
        配件名称: 'Front Disc Brake Pad Set (OEM Spec)',
        品牌: 'Brembo',
        适配车型: 'BMW 328i / 330i F30 / 428i F32',
        '单价(USD)': 53.0,
        库存数量: 92,
        所在仓库: '纽约新泽西仓 (EWR)',
        更新时间: '2026-03-01 10:30',
    },
    {
        id: 'gs-na-04',
        OE号: '06L115562B',
        配件名称: 'Engine Oil Filter Element (EA888 Gen3)',
        品牌: 'MANN-FILTER',
        适配车型: 'VW Tiguan / GTI / Audi A4 / Q5 2.0T',
        '单价(USD)': 9.5,
        库存数量: 620,
        所在仓库: '芝加哥仓 (ORD)',
        更新时间: '2026-03-01 10:40',
    },
    {
        id: 'gs-na-05',
        OE号: '90919-01253',
        配件名称: 'Iridium Long Life Spark Plug (4-Pack Unit)',
        品牌: 'Denso',
        适配车型: 'Toyota Corolla / Prius / Matrix 1.8L',
        '单价(USD)': 9.8,
        库存数量: 840,
        所在仓库: '洛杉矶仓 (LAX)',
        更新时间: '2026-03-01 10:50',
    },
    {
        id: 'gs-na-06',
        OE号: 'A0004209800',
        配件名称: 'Front Brake Pads (W205 / X253)',
        品牌: 'Bosch',
        适配车型: 'Mercedes-Benz C300 / GLC300',
        '单价(USD)': 58.0,
        库存数量: 76,
        所在仓库: '纽约新泽西仓 (EWR)',
        更新时间: '2026-03-01 10:20',
    },
    {
        id: 'gs-na-07',
        OE号: '45022-T2G-A00',
        配件名称: 'Front QuietCast Brake Pad Set',
        品牌: 'Bosch',
        适配车型: 'Honda Accord 2013-2022 / CR-V',
        '单价(USD)': 33.8,
        库存数量: 194,
        所在仓库: '休斯顿仓 (IAH)',
        更新时间: '2026-03-01 10:15',
    },
    {
        id: 'gs-na-08',
        OE号: '1K0615301AA',
        配件名称: 'Front Coated Vented Brake Rotor 312mm',
        品牌: 'Brembo',
        适配车型: 'VW Passat / Tiguan / GTI / Audi A3',
        '单价(USD)': 66.5,
        库存数量: 84,
        所在仓库: '芝加哥仓 (ORD)',
        更新时间: '2026-03-01 09:50',
    },
    {
        id: 'gs-na-09',
        OE号: 'FL-500S',
        配件名称: 'Motorcraft Spin-On Oil Filter',
        品牌: 'Bosch',
        适配车型: 'Ford F-150 / Explorer / Mustang 3.5L/5.0L',
        '单价(USD)': 6.9,
        库存数量: 740,
        所在仓库: '休斯顿仓 (IAH)',
        更新时间: '2026-03-01 10:05',
    },
    {
        id: 'gs-na-10',
        OE号: '19256067',
        配件名称: 'Front Heavy-Duty Ceramic Brake Pads',
        品牌: 'TRW',
        适配车型: 'Chevrolet Silverado 1500 / GMC Sierra / Tahoe',
        '单价(USD)': 42.0,
        库存数量: 156,
        所在仓库: '休斯顿仓 (IAH)',
        更新时间: '2026-03-01 09:45',
    },
    {
        id: 'gs-na-11',
        OE号: '68223029AA',
        配件名称: 'Pentastar 3.6L Oil Filter Cartridge',
        品牌: 'Mahle',
        适配车型: 'Jeep Wrangler / Grand Cherokee / Ram 1500',
        '单价(USD)': 8.2,
        库存数量: 510,
        所在仓库: '芝加哥仓 (ORD)',
        更新时间: '2026-03-01 10:10',
    },
    {
        id: 'gs-na-12',
        OE号: '12621258',
        配件名称: 'Iridium Spark Plug 41-110',
        品牌: 'NGK',
        适配车型: 'Chevrolet Silverado / Suburban / Camaro V8',
        '单价(USD)': 8.5,
        库存数量: 920,
        所在仓库: '洛杉矶仓 (LAX)',
        更新时间: '2026-03-01 10:35',
    },
    {
        id: 'gs-na-13',
        OE号: '48510-06A30',
        配件名称: 'Front Right Excel-G Gas Strut',
        品牌: 'KYB',
        适配车型: 'Toyota Camry 2018-2024',
        '单价(USD)': 59.5,
        库存数量: 64,
        所在仓库: '洛杉矶仓 (LAX)',
        更新时间: '2026-02-28 21:10',
    },
    {
        id: 'gs-na-14',
        OE号: 'BRF-1479',
        配件名称: 'Front Severe-Duty Brake Pad Set',
        品牌: 'Brembo',
        适配车型: 'Ford F-150 2015-2023 / Expedition',
        '单价(USD)': 47.5,
        库存数量: 118,
        所在仓库: '休斯顿仓 (IAH)',
        更新时间: '2026-03-01 09:55',
    },
    {
        id: 'gs-na-15',
        OE号: '27301-2B010',
        配件名称: 'Ignition Coil Pack Assembly',
        品牌: 'Denso',
        适配车型: 'Hyundai Elantra / Kia Forte / Soul 1.6L',
        '单价(USD)': 21.4,
        库存数量: 305,
        所在仓库: '纽约新泽西仓 (EWR)',
        更新时间: '2026-03-01 10:25',
    },
]

const GSHEET_EU_ROWS: DemoPartRow[] = [
    {
        id: 'gs-eu-01',
        OE号: '1K0698151F',
        配件名称: 'Bremsbelagsatz Vorderachse (Low-Noise)',
        品牌: 'Bosch',
        适配车型: 'VW Golf VI/VII / Audi A3 8P/8V / Skoda Octavia',
        '单价(USD)': 33.2,
        库存数量: 210,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 10:55',
    },
    {
        id: 'gs-eu-02',
        OE号: '4G0615301K',
        配件名称: '前打孔刹车盘 345mm (ECE-R90 认证)',
        品牌: 'Brembo',
        适配车型: 'Audi A6 C7 / A7 4G / Q5 8R',
        '单价(USD)': 79.0,
        库存数量: 68,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 10:50',
    },
    {
        id: 'gs-eu-03',
        OE号: '34116858652',
        配件名称: '前轮制动片套装 (ECE-R90 认证)',
        品牌: 'Brembo',
        适配车型: 'BMW 3er F30/F31 / 4er F32/F36',
        '单价(USD)': 51.8,
        库存数量: 124,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 10:40',
    },
    {
        id: 'gs-eu-04',
        OE号: '06L115562B',
        配件名称: 'HU 6013 z 机油滤清器 (欧洲原装)',
        品牌: 'MANN-FILTER',
        适配车型: 'VW Golf GTI / Audi A4 B9 / Q5 FY',
        '单价(USD)': 9.1,
        库存数量: 780,
        所在仓库: '鹿特丹仓 (RTM)',
        更新时间: '2026-03-01 10:35',
    },
    {
        id: 'gs-eu-05',
        OE号: 'A0004209800',
        配件名称: '前桥刹车片 (带欧标报警线)',
        品牌: 'Bosch',
        适配车型: 'Mercedes-Benz C-Klasse W205 / GLC X253',
        '单价(USD)': 56.5,
        库存数量: 103,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 10:20',
    },
    {
        id: 'gs-eu-06',
        OE号: '8K0407693AD',
        配件名称: '前左铝合金弯臂 (Lemförder 德国仓)',
        品牌: 'ZF Lemförder',
        适配车型: 'Audi A4 B8 / A5 8T / Q5 8R',
        '单价(USD)': 69.0,
        库存数量: 54,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 09:50',
    },
    {
        id: 'gs-eu-07',
        OE号: '03L198119F',
        配件名称: 'CT1139K2 正时皮带水泵套装',
        品牌: 'Continental',
        适配车型: 'VW Passat B7 / Tiguan / Audi A3 2.0 TDI',
        '单价(USD)': 92.0,
        库存数量: 49,
        所在仓库: '鹿特丹仓 (RTM)',
        更新时间: '2026-03-01 09:40',
    },
    {
        id: 'gs-eu-08',
        OE号: '1611456380',
        配件名称: '前轮刹车片 (PSA 法系专用)',
        品牌: 'Valeo',
        适配车型: '标致3008 / 508 / 雪铁龙C5 Aircross',
        '单价(USD)': 29.5,
        库存数量: 185,
        所在仓库: '鹿特丹仓 (RTM)',
        更新时间: '2026-03-01 10:10',
    },
    {
        id: 'gs-eu-09',
        OE号: '410608481R',
        配件名称: '前制动片套装 (含附件卡簧)',
        品牌: 'TRW',
        适配车型: '雷诺梅甘娜 / 科雷嘉 / 日产逍客 J11',
        '单价(USD)': 27.9,
        库存数量: 230,
        所在仓库: '鹿特丹仓 (RTM)',
        更新时间: '2026-02-28 22:15',
    },
    {
        id: 'gs-eu-10',
        OE号: '31341301',
        配件名称: 'Drive-E 2.0T 机油滤芯套件',
        品牌: 'MANN-FILTER',
        适配车型: '沃尔沃XC60 / XC90 / S90 SPA平台',
        '单价(USD)': 10.4,
        库存数量: 410,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 10:00',
    },
    {
        id: 'gs-eu-11',
        OE号: '5Q0413031FN',
        配件名称: '前轴双筒气压减震器',
        品牌: 'Sachs',
        适配车型: 'VW Golf VII / Seat Leon / Skoda Octavia III',
        '单价(USD)': 61.5,
        库存数量: 87,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 09:30',
    },
    {
        id: 'gs-eu-12',
        OE号: '11428575211',
        配件名称: 'OX 813/2D 机油滤清器',
        品牌: 'Mahle',
        适配车型: 'BMW 3er G20 / 5er G30 / X3 G01',
        '单价(USD)': 10.8,
        库存数量: 350,
        所在仓库: '鹿特丹仓 (RTM)',
        更新时间: '2026-03-01 10:15',
    },
    {
        id: 'gs-eu-13',
        OE号: '95535193950',
        配件名称: '前六活塞卡钳高性能刹车片',
        品牌: 'Brembo',
        适配车型: '保时捷卡宴 Cayenne / 大众途锐 Touareg',
        '单价(USD)': 88.0,
        库存数量: 42,
        所在仓库: '汉堡仓 (HAM)',
        更新时间: '2026-03-01 10:30',
    },
]

export const DEMO_SHEETS: DemoSheet[] = [
    {
        id: 'wps-german-quote',
        tokenId: 'demo-token-wps-master',
        tokenName: '汽配报价主表 (WPS 智能表格)',
        platform: 'wps',
        sheetName: '德系底盘与制动报价',
        description: '大众 / 奥迪 / 宝马 / 奔驰常用制动、滤清与底盘件',
        rows: WPS_GERMAN_ROWS,
    },
    {
        id: 'wps-japanese-quote',
        tokenId: 'demo-token-wps-master',
        tokenName: '汽配报价主表 (WPS 智能表格)',
        platform: 'wps',
        sheetName: '日系保养与点火报价',
        description: '丰田 / 本田 / 日产保养滤清、制动与点火件',
        rows: WPS_JAPANESE_ROWS,
    },
    {
        id: 'gsheet-na-stock',
        tokenId: 'demo-token-gsheet-overseas',
        tokenName: '海外仓实时库存表 (Google Sheets)',
        platform: 'gsheet',
        sheetName: '北美海外仓库存',
        description: 'LAX / EWR / ORD / IAH 实时可发库存',
        rows: GSHEET_NA_ROWS,
    },
    {
        id: 'gsheet-eu-stock',
        tokenId: 'demo-token-gsheet-overseas',
        tokenName: '海外仓实时库存表 (Google Sheets)',
        platform: 'gsheet',
        sheetName: '欧洲海外仓库存',
        description: '汉堡仓 (HAM) / 鹿特丹仓 (RTM) 欧标认证库存',
        rows: GSHEET_EU_ROWS,
    },
]

// 示例批量件号：包含跨双平台命中、去横杠标点命中、以及2个故意未命中件号以展示未查找到占位行
export const SAMPLE_BATCH_OES: string[] = [
    '1K0698151F',
    '0446533450',      // 去掉了横杠，开启"标点过滤"后可自动命中 04465-33450
    '34116858652',
    '06L115562B',
    '999-NOT-FOUND-01', // 模拟未找到件号 #1
    'A0004209800',
    '8E0999000X',       // 模拟未找到件号 #2
]

export function normalizeSearchText(raw: string, clean: boolean): string {
    const trimmed = String(raw ?? '').trim().toLowerCase()
    if (!clean) return trimmed
    // 移除常见标点符号、横杠、下划线和空白符（模拟系统真实标点过滤机制）
    return trimmed.replace(/[\s\-_./\\,;:()[\]{}'"+]+/g, '')
}

export function matchCellValue(
    cellValue: unknown,
    queryValue: string,
    op: DemoMatchOp,
    clean: boolean
): boolean {
    const target = normalizeSearchText(String(cellValue ?? ''), clean)
    const needle = normalizeSearchText(queryValue, clean)
    if (!needle) return true
    if (op === 'Equals') return target === needle
    if (op === 'BeginWith') return target.startsWith(needle)
    return target.includes(needle)
}

export function runDemoCriteriaSearch(
    sheets: DemoSheet[],
    conditions: DemoCriteriaCondition[]
): DemoSheetResult[] {
    const activeConditions = conditions.filter((c) => c.value.trim() !== '')
    const opLabels: Record<DemoMatchOp, string> = {
        Contains: '包含',
        Equals: '等于',
        BeginWith: '前缀',
    }
    const criteriaSummary =
        activeConditions.length === 0
            ? '全部数据（未填写筛选条件）'
            : activeConditions
                  .map((c) => `${c.column} ${opLabels[c.op]} "${c.value.trim()}"`)
                  .join(' AND ')

    return sheets.map((sheet) => {
        const matched =
            activeConditions.length === 0
                ? sheet.rows
                : sheet.rows.filter((row) =>
                      activeConditions.every((cond) =>
                          matchCellValue(row[cond.column], cond.value, cond.op, cond.clean)
                      )
                  )
        return {
            sheetId: sheet.id,
            tokenId: sheet.tokenId,
            tokenName: sheet.tokenName,
            platform: sheet.platform,
            sheetName: sheet.sheetName,
            criteriaSummary,
            mode: 'criteria',
            rows: matched,
        }
    })
}

export function runDemoBatchSearch(
    sheets: DemoSheet[],
    rawBatchInput: string,
    targetColumn: DemoColumnKey,
    op: DemoMatchOp,
    clean: boolean
): DemoSheetResult[] {
    const parsedValues = rawBatchInput
        .split(/[\n,\t]+/)
        .map((v) => v.trim())
        .filter((v) => v.length > 0)

    const allQueryItems: DemoBatchQueryItem[] = parsedValues.map((rawValue, idx) => ({
        queryId: `Q${String(idx + 1).padStart(2, '0')}`,
        rawValue,
    }))

    const opLabels: Record<DemoMatchOp, string> = {
        Contains: '包含',
        Equals: '精确等于',
        BeginWith: '前缀匹配',
    }

    return sheets.map((sheet) => {
        const matchedRows: Array<DemoPartRow & { _BatchQueryID?: string; _MatchedQuery?: string }> = []
        const matchedQueryIds = new Set<string>()

        for (const item of allQueryItems) {
            const hits = sheet.rows.filter((row) =>
                matchCellValue(row[targetColumn], item.rawValue, op, clean)
            )
            if (hits.length > 0) {
                matchedQueryIds.add(item.queryId)
                for (const hit of hits) {
                    matchedRows.push({
                        ...hit,
                        _BatchQueryID: item.queryId,
                        _MatchedQuery: item.rawValue,
                    })
                }
            }
        }

        const notFoundItems = allQueryItems.filter((item) => !matchedQueryIds.has(item.queryId))

        return {
            sheetId: sheet.id,
            tokenId: sheet.tokenId,
            tokenName: sheet.tokenName,
            platform: sheet.platform,
            sheetName: sheet.sheetName,
            criteriaSummary: `批量搜索 ${allQueryItems.length} 个「${targetColumn}」(${opLabels[op]}${clean ? ' · 过滤标点' : ''})`,
            mode: 'batch',
            rows: matchedRows,
            allQueryItems,
            matchedQueryIds: Array.from(matchedQueryIds),
            notFoundItems,
        }
    })
}

function sanitizeWorksheetName(name: string, usedNames: Set<string>): string {
    const base = name.replace(/[\\/*?:[\]]/g, '_').slice(0, 28) || 'Sheet'
    let candidate = base
    let counter = 1
    while (usedNames.has(candidate)) {
        candidate = `${base.slice(0, 25)}_${counter}`
        counter++
    }
    usedNames.add(candidate)
    return candidate
}

export async function exportDemoResultsToExcel(
    results: DemoSheetResult[],
    visibleColumns: DemoColumnKey[],
    includeNotFoundRows: boolean,
    filePrefix = '云表格沙盒搜索结果'
): Promise<void> {
    const ExcelJS = (await import('exceljs')).default
    const { saveAs } = await import('file-saver')

    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'Cloud Sheet Quick Search Demo'
    workbook.created = new Date()

    const usedNames = new Set<string>()
    let hasExportableSheet = false

    for (const res of results) {
        const isBatch = res.mode === 'batch' && !!res.allQueryItems?.length
        const headers = isBatch ? ['QueryID', '查询件号', '匹配状态', ...visibleColumns] : [...visibleColumns]

        const rowsToWrite: Array<{ values: (string | number)[]; isNotFound: boolean }> = []

        if (isBatch && includeNotFoundRows && res.allQueryItems) {
            const byQueryId = new Map<string, typeof res.rows>()
            for (const r of res.rows) {
                const qid = r._BatchQueryID || ''
                if (!byQueryId.has(qid)) byQueryId.set(qid, [])
                byQueryId.get(qid)!.push(r)
            }
            for (const qItem of res.allQueryItems) {
                const hits = byQueryId.get(qItem.queryId)
                if (hits && hits.length > 0) {
                    for (const row of hits) {
                        rowsToWrite.push({
                            isNotFound: false,
                            values: [qItem.queryId, qItem.rawValue, '已命中', ...visibleColumns.map((col) => row[col])],
                        })
                    }
                } else {
                    rowsToWrite.push({
                        isNotFound: true,
                        values: [qItem.queryId, qItem.rawValue, '未查找到', ...visibleColumns.map(() => '-')],
                    })
                }
            }
        } else {
            for (const row of res.rows) {
                rowsToWrite.push({
                    isNotFound: false,
                    values: isBatch
                        ? [
                              row._BatchQueryID || '',
                              row._MatchedQuery || '',
                              '已命中',
                              ...visibleColumns.map((col) => row[col]),
                          ]
                        : visibleColumns.map((col) => row[col]),
                })
            }
        }

        if (rowsToWrite.length === 0) continue

        hasExportableSheet = true
        const wsName = sanitizeWorksheetName(
            `${res.platform === 'wps' ? 'WPS' : 'GS'}_${res.sheetName}`,
            usedNames
        )
        const worksheet = workbook.addWorksheet(wsName)

        const headerRow = worksheet.addRow(headers)
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4F46E5' },
        }
        headerRow.alignment = { vertical: 'middle', horizontal: 'left' }
        headerRow.height = 24

        for (const item of rowsToWrite) {
            const excelRow = worksheet.addRow(item.values)
            if (item.isNotFound) {
                excelRow.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFEF3C7' },
                }
                excelRow.font = { color: { argb: 'FFB45309' }, italic: true }
            }
        }

        // 自动计算列宽
        headers.forEach((h, idx) => {
            const maxLen = Math.max(
                String(h).length * 2,
                ...rowsToWrite.map((r) => String(r.values[idx] ?? '').length + 2)
            )
            worksheet.getColumn(idx + 1).width = Math.min(Math.max(maxLen, 12), 42)
        })
    }

    if (!hasExportableSheet) {
        throw new Error('当前没有可导出的记录')
    }

    const buffer = await workbook.xlsx.writeBuffer()
    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const dateTag = new Date().toISOString().slice(0, 10)
    saveAs(blob, `${filePrefix}_${dateTag}.xlsx`)
}
