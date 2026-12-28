/**
 * Built-in city coordinates for the lean MVP (zero external geocoding API).
 * Timezone is derived from lat/lon via `tz-lookup` on the server.
 */
export interface City {
  id: string;
  en: string;
  zh: string;
  country: string;
  lat: number;
  lon: number;
}

export const CITIES: City[] = [
  // China — North
  { id: "beijing", en: "Beijing", zh: "北京", country: "CN", lat: 39.9042, lon: 116.4074 },
  { id: "tianjin", en: "Tianjin", zh: "天津", country: "CN", lat: 39.0842, lon: 117.2009 },
  { id: "shijiazhuang", en: "Shijiazhuang", zh: "石家庄", country: "CN", lat: 38.0428, lon: 114.5149 },
  { id: "tangshan", en: "Tangshan", zh: "唐山", country: "CN", lat: 39.6308, lon: 118.1802 },
  { id: "qinhuangdao", en: "Qinhuangdao", zh: "秦皇岛", country: "CN", lat: 39.9354, lon: 119.6005 },
  { id: "taiyuan", en: "Taiyuan", zh: "太原", country: "CN", lat: 37.8706, lon: 112.5489 },
  { id: "hohhot", en: "Hohhot", zh: "呼和浩特", country: "CN", lat: 40.8426, lon: 111.7492 },
  { id: "baotou", en: "Baotou", zh: "包头", country: "CN", lat: 40.6574, lon: 109.8404 },
  // China — Northeast
  { id: "shenyang", en: "Shenyang", zh: "沈阳", country: "CN", lat: 41.8057, lon: 123.4315 },
  { id: "dalian", en: "Dalian", zh: "大连", country: "CN", lat: 38.914, lon: 121.6147 },
  { id: "changchun", en: "Changchun", zh: "长春", country: "CN", lat: 43.8171, lon: 125.3235 },
  { id: "harbin", en: "Harbin", zh: "哈尔滨", country: "CN", lat: 45.8038, lon: 126.5349 },
  { id: "qiqihar", en: "Qiqihar", zh: "齐齐哈尔", country: "CN", lat: 47.3543, lon: 123.918 },
  { id: "mudanjiang", en: "Mudanjiang", zh: "牡丹江", country: "CN", lat: 44.5513, lon: 129.6361 },
  // China — East
  { id: "shanghai", en: "Shanghai", zh: "上海", country: "CN", lat: 31.2304, lon: 121.4737 },
  { id: "nanjing", en: "Nanjing", zh: "南京", country: "CN", lat: 32.0603, lon: 118.7969 },
  { id: "suzhou", en: "Suzhou", zh: "苏州", country: "CN", lat: 31.2989, lon: 120.5853 },
  { id: "wuxi", en: "Wuxi", zh: "无锡", country: "CN", lat: 31.4912, lon: 120.3119 },
  { id: "changzhou", en: "Changzhou", zh: "常州", country: "CN", lat: 31.8111, lon: 119.9741 },
  { id: "nantong", en: "Nantong", zh: "南通", country: "CN", lat: 31.9802, lon: 120.8943 },
  { id: "xuzhou", en: "Xuzhou", zh: "徐州", country: "CN", lat: 34.2058, lon: 117.2845 },
  { id: "hangzhou", en: "Hangzhou", zh: "杭州", country: "CN", lat: 30.2741, lon: 120.1551 },
  { id: "ningbo", en: "Ningbo", zh: "宁波", country: "CN", lat: 29.8683, lon: 121.544 },
  { id: "wenzhou", en: "Wenzhou", zh: "温州", country: "CN", lat: 27.9944, lon: 120.6994 },
  { id: "jiaxing", en: "Jiaxing", zh: "嘉兴", country: "CN", lat: 30.7461, lon: 120.7555 },
  { id: "shaoxing", en: "Shaoxing", zh: "绍兴", country: "CN", lat: 30.0029, lon: 120.5802 },
  { id: "hefei", en: "Hefei", zh: "合肥", country: "CN", lat: 31.8206, lon: 117.2272 },
  { id: "wuhu", en: "Wuhu", zh: "芜湖", country: "CN", lat: 31.3529, lon: 118.4326 },
  { id: "fuzhou", en: "Fuzhou", zh: "福州", country: "CN", lat: 26.0745, lon: 119.2965 },
  { id: "xiamen", en: "Xiamen", zh: "厦门", country: "CN", lat: 24.4798, lon: 118.0894 },
  { id: "quanzhou", en: "Quanzhou", zh: "泉州", country: "CN", lat: 24.8741, lon: 118.6757 },
  { id: "nanchang", en: "Nanchang", zh: "南昌", country: "CN", lat: 28.6829, lon: 115.8582 },
  { id: "ganzhou", en: "Ganzhou", zh: "赣州", country: "CN", lat: 25.831, lon: 114.9337 },
  { id: "jinan", en: "Jinan", zh: "济南", country: "CN", lat: 36.6512, lon: 117.1201 },
  { id: "qingdao", en: "Qingdao", zh: "青岛", country: "CN", lat: 36.0671, lon: 120.3826 },
  { id: "yantai", en: "Yantai", zh: "烟台", country: "CN", lat: 37.4638, lon: 121.4479 },
  { id: "weifang", en: "Weifang", zh: "潍坊", country: "CN", lat: 36.7073, lon: 119.1611 },
  { id: "weihai", en: "Weihai", zh: "威海", country: "CN", lat: 37.5134, lon: 122.1204 },
  // China — Central & South
  { id: "zhengzhou", en: "Zhengzhou", zh: "郑州", country: "CN", lat: 34.7466, lon: 113.6254 },
  { id: "luoyang", en: "Luoyang", zh: "洛阳", country: "CN", lat: 34.6197, lon: 112.454 },
  { id: "wuhan", en: "Wuhan", zh: "武汉", country: "CN", lat: 30.5928, lon: 114.3055 },
  { id: "yichang", en: "Yichang", zh: "宜昌", country: "CN", lat: 30.6919, lon: 111.2865 },
  { id: "changsha", en: "Changsha", zh: "长沙", country: "CN", lat: 28.2282, lon: 112.9388 },
  { id: "zhuzhou", en: "Zhuzhou", zh: "株洲", country: "CN", lat: 27.8277, lon: 113.1338 },
  { id: "yueyang", en: "Yueyang", zh: "岳阳", country: "CN", lat: 29.3571, lon: 113.1288 },
  { id: "guangzhou", en: "Guangzhou", zh: "广州", country: "CN", lat: 23.1291, lon: 113.2644 },
  { id: "shenzhen", en: "Shenzhen", zh: "深圳", country: "CN", lat: 22.5431, lon: 114.0579 },
  { id: "zhuhai", en: "Zhuhai", zh: "珠海", country: "CN", lat: 22.271, lon: 113.5767 },
  { id: "foshan", en: "Foshan", zh: "佛山", country: "CN", lat: 23.0218, lon: 113.1219 },
  { id: "dongguan", en: "Dongguan", zh: "东莞", country: "CN", lat: 23.0207, lon: 113.7518 },
  { id: "zhongshan", en: "Zhongshan", zh: "中山", country: "CN", lat: 22.5176, lon: 113.3928 },
  { id: "shantou", en: "Shantou", zh: "汕头", country: "CN", lat: 23.3541, lon: 116.6819 },
  { id: "nanning", en: "Nanning", zh: "南宁", country: "CN", lat: 22.817, lon: 108.3665 },
  { id: "guilin", en: "Guilin", zh: "桂林", country: "CN", lat: 25.2736, lon: 110.2901 },
  { id: "liuzhou", en: "Liuzhou", zh: "柳州", country: "CN", lat: 24.3264, lon: 109.4167 },
  { id: "haikou", en: "Haikou", zh: "海口", country: "CN", lat: 20.044, lon: 110.1999 },
  { id: "sanya", en: "Sanya", zh: "三亚", country: "CN", lat: 18.2528, lon: 109.5119 },
  // China — Southwest (incl. Guiyang)
  { id: "chongqing", en: "Chongqing", zh: "重庆", country: "CN", lat: 29.563, lon: 106.5516 },
  { id: "chengdu", en: "Chengdu", zh: "成都", country: "CN", lat: 30.5728, lon: 104.0668 },
  { id: "mianyang", en: "Mianyang", zh: "绵阳", country: "CN", lat: 31.467, lon: 104.6795 },
  { id: "yibin", en: "Yibin", zh: "宜宾", country: "CN", lat: 28.7515, lon: 104.6434 },
  { id: "guiyang", en: "Guiyang", zh: "贵阳", country: "CN", lat: 26.647, lon: 106.6302 },
  { id: "zunyi", en: "Zunyi", zh: "遵义", country: "CN", lat: 27.7259, lon: 106.9271 },
  { id: "liupanshui", en: "Liupanshui", zh: "六盘水", country: "CN", lat: 26.5925, lon: 104.8314 },
  { id: "kunming", en: "Kunming", zh: "昆明", country: "CN", lat: 25.0389, lon: 102.7183 },
  { id: "dali", en: "Dali", zh: "大理", country: "CN", lat: 25.6065, lon: 100.2676 },
  { id: "lijiang", en: "Lijiang", zh: "丽江", country: "CN", lat: 26.8721, lon: 100.2299 },
  { id: "lhasa", en: "Lhasa", zh: "拉萨", country: "CN", lat: 29.65, lon: 91.1172 },
  { id: "shigatse", en: "Shigatse", zh: "日喀则", country: "CN", lat: 29.2669, lon: 88.8806 },
  // China — Northwest
  { id: "xian", en: "Xi'an", zh: "西安", country: "CN", lat: 34.3416, lon: 108.9398 },
  { id: "xianyang", en: "Xianyang", zh: "咸阳", country: "CN", lat: 34.3296, lon: 108.7092 },
  { id: "lanzhou", en: "Lanzhou", zh: "兰州", country: "CN", lat: 36.0611, lon: 103.8343 },
  { id: "xining", en: "Xining", zh: "西宁", country: "CN", lat: 36.6171, lon: 101.7782 },
  { id: "yinchuan", en: "Yinchuan", zh: "银川", country: "CN", lat: 38.4872, lon: 106.2309 },
  { id: "urumqi", en: "Urumqi", zh: "乌鲁木齐", country: "CN", lat: 43.8256, lon: 87.6168 },
  { id: "kashgar", en: "Kashgar", zh: "喀什", country: "CN", lat: 39.4704, lon: 75.9898 },
  { id: "yining", en: "Yining", zh: "伊宁", country: "CN", lat: 43.9216, lon: 81.3179 },
  // China — Hong Kong, Macao, Taiwan
  { id: "hong-kong", en: "Hong Kong, China", zh: "中国香港", country: "CN", lat: 22.3193, lon: 114.1694 },
  { id: "macao", en: "Macao, China", zh: "中国澳门", country: "CN", lat: 22.1987, lon: 113.5439 },
  { id: "taipei", en: "Taipei, China", zh: "中国台湾·台北", country: "CN", lat: 25.033, lon: 121.5654 },
  { id: "kaohsiung", en: "Kaohsiung, China", zh: "中国台湾·高雄", country: "CN", lat: 22.6273, lon: 120.3014 },
  { id: "taichung", en: "Taichung, China", zh: "中国台湾·台中", country: "CN", lat: 24.1477, lon: 120.6736 },
  { id: "tainan", en: "Tainan, China", zh: "中国台湾·台南", country: "CN", lat: 22.9999, lon: 120.2269 },
  // North America
  { id: "new-york", en: "New York", zh: "纽约", country: "US", lat: 40.7128, lon: -74.006 },
  { id: "los-angeles", en: "Los Angeles", zh: "洛杉矶", country: "US", lat: 34.0522, lon: -118.2437 },
  { id: "chicago", en: "Chicago", zh: "芝加哥", country: "US", lat: 41.8781, lon: -87.6298 },
  { id: "houston", en: "Houston", zh: "休斯顿", country: "US", lat: 29.7604, lon: -95.3698 },
  { id: "dallas", en: "Dallas", zh: "达拉斯", country: "US", lat: 32.7767, lon: -96.797 },
  { id: "austin", en: "Austin", zh: "奥斯汀", country: "US", lat: 30.2672, lon: -97.7431 },
  { id: "san-francisco", en: "San Francisco", zh: "旧金山", country: "US", lat: 37.7749, lon: -122.4194 },
  { id: "san-diego", en: "San Diego", zh: "圣迭戈", country: "US", lat: 32.7157, lon: -117.1611 },
  { id: "seattle", en: "Seattle", zh: "西雅图", country: "US", lat: 47.6062, lon: -122.3321 },
  { id: "portland", en: "Portland", zh: "波特兰", country: "US", lat: 45.5152, lon: -122.6784 },
  { id: "miami", en: "Miami", zh: "迈阿密", country: "US", lat: 25.7617, lon: -80.1918 },
  { id: "atlanta", en: "Atlanta", zh: "亚特兰大", country: "US", lat: 33.749, lon: -84.388 },
  { id: "boston", en: "Boston", zh: "波士顿", country: "US", lat: 42.3601, lon: -71.0589 },
  { id: "philadelphia", en: "Philadelphia", zh: "费城", country: "US", lat: 39.9526, lon: -75.1652 },
  { id: "washington", en: "Washington, D.C.", zh: "华盛顿", country: "US", lat: 38.9072, lon: -77.0369 },
  { id: "denver", en: "Denver", zh: "丹佛", country: "US", lat: 39.7392, lon: -104.9903 },
  { id: "phoenix", en: "Phoenix", zh: "菲尼克斯", country: "US", lat: 33.4484, lon: -112.074 },
  { id: "las-vegas", en: "Las Vegas", zh: "拉斯维加斯", country: "US", lat: 36.1699, lon: -115.1398 },
  { id: "honolulu", en: "Honolulu", zh: "檀香山", country: "US", lat: 21.3069, lon: -157.8583 },
  { id: "toronto", en: "Toronto", zh: "多伦多", country: "CA", lat: 43.6532, lon: -79.3832 },
  { id: "vancouver", en: "Vancouver", zh: "温哥华", country: "CA", lat: 49.2827, lon: -123.1207 },
  { id: "montreal", en: "Montreal", zh: "蒙特利尔", country: "CA", lat: 45.5019, lon: -73.5674 },
  { id: "ottawa", en: "Ottawa", zh: "渥太华", country: "CA", lat: 45.4215, lon: -75.6972 },
  { id: "calgary", en: "Calgary", zh: "卡尔加里", country: "CA", lat: 51.0447, lon: -114.0719 },
  { id: "mexico-city", en: "Mexico City", zh: "墨西哥城", country: "MX", lat: 19.4326, lon: -99.1332 },
  // Europe & Oceania
  { id: "london", en: "London", zh: "伦敦", country: "GB", lat: 51.5072, lon: -0.1276 },
  { id: "manchester", en: "Manchester", zh: "曼彻斯特", country: "GB", lat: 53.4808, lon: -2.2426 },
  { id: "edinburgh", en: "Edinburgh", zh: "爱丁堡", country: "GB", lat: 55.9533, lon: -3.1883 },
  { id: "birmingham", en: "Birmingham", zh: "伯明翰", country: "GB", lat: 52.4862, lon: -1.8904 },
  { id: "dublin", en: "Dublin", zh: "都柏林", country: "IE", lat: 53.3498, lon: -6.2603 },
  { id: "paris", en: "Paris", zh: "巴黎", country: "FR", lat: 48.8566, lon: 2.3522 },
  { id: "berlin", en: "Berlin", zh: "柏林", country: "DE", lat: 52.52, lon: 13.405 },
  { id: "munich", en: "Munich", zh: "慕尼黑", country: "DE", lat: 48.1351, lon: 11.582 },
  { id: "madrid", en: "Madrid", zh: "马德里", country: "ES", lat: 40.4168, lon: -3.7038 },
  { id: "barcelona", en: "Barcelona", zh: "巴塞罗那", country: "ES", lat: 41.3874, lon: 2.1686 },
  { id: "rome", en: "Rome", zh: "罗马", country: "IT", lat: 41.9028, lon: 12.4964 },
  { id: "milan", en: "Milan", zh: "米兰", country: "IT", lat: 45.4642, lon: 9.19 },
  { id: "amsterdam", en: "Amsterdam", zh: "阿姆斯特丹", country: "NL", lat: 52.3676, lon: 4.9041 },
  { id: "zurich", en: "Zurich", zh: "苏黎世", country: "CH", lat: 47.3769, lon: 8.5417 },
  { id: "vienna", en: "Vienna", zh: "维也纳", country: "AT", lat: 48.2082, lon: 16.3738 },
  { id: "prague", en: "Prague", zh: "布拉格", country: "CZ", lat: 50.0755, lon: 14.4378 },
  { id: "stockholm", en: "Stockholm", zh: "斯德哥尔摩", country: "SE", lat: 59.3293, lon: 18.0686 },
  { id: "oslo", en: "Oslo", zh: "奥斯陆", country: "NO", lat: 59.9139, lon: 10.7522 },
  { id: "copenhagen", en: "Copenhagen", zh: "哥本哈根", country: "DK", lat: 55.6761, lon: 12.5683 },
  { id: "helsinki", en: "Helsinki", zh: "赫尔辛基", country: "FI", lat: 60.1699, lon: 24.9384 },
  { id: "lisbon", en: "Lisbon", zh: "里斯本", country: "PT", lat: 38.7223, lon: -9.1393 },
  { id: "brussels", en: "Brussels", zh: "布鲁塞尔", country: "BE", lat: 50.8503, lon: 4.3517 },
  { id: "athens", en: "Athens", zh: "雅典", country: "GR", lat: 37.9838, lon: 23.7275 },
  { id: "istanbul", en: "Istanbul", zh: "伊斯坦布尔", country: "TR", lat: 41.0082, lon: 28.9784 },
  { id: "moscow", en: "Moscow", zh: "莫斯科", country: "RU", lat: 55.7558, lon: 37.6173 },
  { id: "sydney", en: "Sydney", zh: "悉尼", country: "AU", lat: -33.8688, lon: 151.2093 },
  { id: "melbourne", en: "Melbourne", zh: "墨尔本", country: "AU", lat: -37.8136, lon: 144.9631 },
  { id: "brisbane", en: "Brisbane", zh: "布里斯班", country: "AU", lat: -27.4698, lon: 153.0251 },
  { id: "perth", en: "Perth", zh: "珀斯", country: "AU", lat: -31.9505, lon: 115.8605 },
  { id: "adelaide", en: "Adelaide", zh: "阿德莱德", country: "AU", lat: -34.9285, lon: 138.6007 },
  { id: "auckland", en: "Auckland", zh: "奥克兰", country: "NZ", lat: -36.8485, lon: 174.7633 },
  // Asia, Middle East & South America
  { id: "tokyo", en: "Tokyo", zh: "东京", country: "JP", lat: 35.6762, lon: 139.6503 },
  { id: "osaka", en: "Osaka", zh: "大阪", country: "JP", lat: 34.6937, lon: 135.5023 },
  { id: "nagoya", en: "Nagoya", zh: "名古屋", country: "JP", lat: 35.1815, lon: 136.9066 },
  { id: "seoul", en: "Seoul", zh: "首尔", country: "KR", lat: 37.5665, lon: 126.978 },
  { id: "busan", en: "Busan", zh: "釜山", country: "KR", lat: 35.1796, lon: 129.0756 },
  { id: "singapore", en: "Singapore", zh: "新加坡", country: "SG", lat: 1.3521, lon: 103.8198 },
  { id: "kuala-lumpur", en: "Kuala Lumpur", zh: "吉隆坡", country: "MY", lat: 3.139, lon: 101.6869 },
  { id: "bangkok", en: "Bangkok", zh: "曼谷", country: "TH", lat: 13.7563, lon: 100.5018 },
  { id: "hanoi", en: "Hanoi", zh: "河内", country: "VN", lat: 21.0278, lon: 105.8342 },
  { id: "ho-chi-minh-city", en: "Ho Chi Minh City", zh: "胡志明市", country: "VN", lat: 10.8231, lon: 106.6297 },
  { id: "jakarta", en: "Jakarta", zh: "雅加达", country: "ID", lat: -6.2088, lon: 106.8456 },
  { id: "manila", en: "Manila", zh: "马尼拉", country: "PH", lat: 14.5995, lon: 120.9842 },
  { id: "mumbai", en: "Mumbai", zh: "孟买", country: "IN", lat: 19.076, lon: 72.8777 },
  { id: "delhi", en: "Delhi", zh: "德里", country: "IN", lat: 28.6139, lon: 77.209 },
  { id: "bengaluru", en: "Bengaluru", zh: "班加罗尔", country: "IN", lat: 12.9716, lon: 77.5946 },
  { id: "dubai", en: "Dubai", zh: "迪拜", country: "AE", lat: 25.2048, lon: 55.2708 },
  { id: "riyadh", en: "Riyadh", zh: "利雅得", country: "SA", lat: 24.7136, lon: 46.6753 },
  { id: "tel-aviv", en: "Tel Aviv", zh: "特拉维夫", country: "IL", lat: 32.0853, lon: 34.7818 },
  { id: "sao-paulo", en: "São Paulo", zh: "圣保罗", country: "BR", lat: -23.5505, lon: -46.6333 },
  { id: "rio-de-janeiro", en: "Rio de Janeiro", zh: "里约热内卢", country: "BR", lat: -22.9068, lon: -43.1729 },
  { id: "buenos-aires", en: "Buenos Aires", zh: "布宜诺斯艾利斯", country: "AR", lat: -34.6037, lon: -58.3816 },
  { id: "santiago", en: "Santiago", zh: "圣地亚哥", country: "CL", lat: -33.4489, lon: -70.6693 },
  { id: "lima", en: "Lima", zh: "利马", country: "PE", lat: -12.0464, lon: -77.0428 },
  { id: "bogota", en: "Bogotá", zh: "波哥大", country: "CO", lat: 4.711, lon: -74.0721 },
];

export function findCity(query: string, locale: "en" | "zh"): City | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return CITIES.find(
    (city) =>
      (locale === "zh" ? city.zh : city.en).toLowerCase() === q ||
      city.id === q ||
      city.en.toLowerCase() === q
  );
}

const COUNTRY_ALIASES: Record<string, string> = {
  CN: "china 中国",
  US: "usa united states america 美国",
  CA: "canada 加拿大",
  GB: "uk britain united kingdom 英国",
  IE: "ireland 爱尔兰",
  FR: "france 法国",
  DE: "germany 德国",
  ES: "spain 西班牙",
  IT: "italy 意大利",
  NL: "netherlands 荷兰",
  CH: "switzerland 瑞士",
  AT: "austria 奥地利",
  AU: "australia 澳大利亚",
  NZ: "new zealand 新西兰",
  JP: "japan 日本",
  KR: "korea 韩国",
  SG: "singapore 新加坡",
  MY: "malaysia 马来西亚",
  TH: "thailand 泰国",
  VN: "vietnam 越南",
  ID: "indonesia 印度尼西亚",
  PH: "philippines 菲律宾",
  IN: "india 印度",
  AE: "uae 阿联酋",
  BR: "brazil 巴西",
  MX: "mexico 墨西哥",
};

/** Case-insensitive search across Chinese name, English name, pinyin id and country. */
export function searchCities(query: string, locale: "en" | "zh", limit = 12): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES.slice(0, limit);
  return CITIES.filter((city) =>
    city.zh.toLowerCase().includes(q) ||
    city.en.toLowerCase().includes(q) ||
    city.id.includes(q) ||
    city.country.toLowerCase().includes(q) ||
    (COUNTRY_ALIASES[city.country] ?? "").includes(q)
  )
    .sort((a, b) => {
      const primaryA = (locale === "zh" ? a.zh : a.en).toLowerCase();
      const primaryB = (locale === "zh" ? b.zh : b.en).toLowerCase();
      const startsA = primaryA.startsWith(q) ? 0 : 1;
      const startsB = primaryB.startsWith(q) ? 0 : 1;
      return startsA - startsB || primaryA.localeCompare(primaryB);
    })
    .slice(0, limit);
}
