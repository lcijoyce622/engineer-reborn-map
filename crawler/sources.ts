/** 品牌名單:爬蟲要抓的品牌和加盟頁(調查結果見 docs/brand-survey.md)。新增品牌前先由人打開官網確認。 */
import { brand3goodAdapter } from "./adapters/3good";
import { brand8funyayAdapter } from "./adapters/8funyay";
import { brand8yoteaAdapter } from "./adapters/8yotea";
import { allRedAdapter } from "./adapters/all-red";
import { allianceLaundryAdapter } from "./adapters/alliance-laundry";
import { aniceholidayAdapter } from "./adapters/aniceholiday";
import { anytimefitnessAdapter } from "./adapters/anytimefitness";
import { apple203Adapter } from "./adapters/apple203";
import { applefriedchickenAdapter } from "./adapters/applefriedchicken";
import { austinenglishAdapter } from "./adapters/austinenglish";
import { baDouYaoAdapter } from "./adapters/ba-dou-yao";
import { baoshenAdapter } from "./adapters/baoshen";
import { baoximantouAdapter } from "./adapters/baoximantou";
import { baristaAdapter } from "./adapters/barista";
import { blackballAdapter } from "./adapters/blackball";
import { brianblackteaAdapter } from "./adapters/brianblacktea";
import { camaAdapter } from "./adapters/cama";
import { canthelpAdapter } from "./adapters/canthelp";
import { chanungAdapter } from "./adapters/chanung";
import { chaoruiAdapter } from "./adapters/chaorui";
import { charmyfoodAdapter } from "./adapters/charmyfood";
import { chatimeAdapter } from "./adapters/chatime";
import { cheogajipAdapter } from "./adapters/cheogajip";
import { chickaronAdapter } from "./adapters/chickaron";
import { chickiliciousAdapter } from "./adapters/chickilicious";
import { chingshinAdapter } from "./adapters/chingshin";
import { chiuHsiangAdapter } from "./adapters/chiu-hsiang";
import { choucookAdapter } from "./adapters/choucook";
import { chuanNiuAdapter } from "./adapters/chuan-niu";
import { chuanciAdapter } from "./adapters/chuanci";
import { chuanzueisiangAdapter } from "./adapters/chuanzueisiang";
import { chun8888Adapter } from "./adapters/chun8888";
import { ciaowinAdapter } from "./adapters/ciaowin";
import { cityburgerAdapter } from "./adapters/cityburger";
import { citywashAdapter } from "./adapters/citywash";
import { clwfoodsAdapter } from "./adapters/clwfoods";
import { coffeexcoffeeAdapter } from "./adapters/coffeexcoffee";
import { comebuy2002Adapter } from "./adapters/comebuy2002";
import { cometrueCoffeeAdapter } from "./adapters/cometrue-coffee";
import { cpfc2001Adapter } from "./adapters/cpfc2001";
import { curvesAdapter } from "./adapters/curves";
import { damingteaAdapter } from "./adapters/damingtea";
import { dannykidsAdapter } from "./adapters/dannykids";
import { darutonAdapter } from "./adapters/daruton";
import { daydaydrinks1Adapter } from "./adapters/daydaydrinks1";
import { dayungsAdapter } from "./adapters/dayungs";
import { devilDfAdapter } from "./adapters/devil-df";
import { dicosAdapter } from "./adapters/dicos";
import { dongchengMenAdapter } from "./adapters/dongcheng-men";
import { donutesAdapter } from "./adapters/donutes";
import { eagletwAdapter } from "./adapters/eagletw";
import { ejeAdapter } from "./adapters/eje";
import { erguotoAdapter } from "./adapters/erguoto";
import { ezLaundryAdapter } from "./adapters/ez-laundry";
import { fatdfcAdapter } from "./adapters/fatdfc";
import { fishcroissantAdapter } from "./adapters/fishcroissant";
import { fullFoodAdapter } from "./adapters/full-food";
import { funWayAdapter } from "./adapters/fun-way";
import { g100Adapter } from "./adapters/g100";
import { georgpeckAdapter } from "./adapters/georgpeck";
import { giraffeAdapter } from "./adapters/giraffe";
import { gloryspaAdapter } from "./adapters/gloryspa";
import { guijiGroupAdapter } from "./adapters/guiji-group";
import { hambdasAdapter } from "./adapters/hambdas";
import { hanjuAdapter } from "./adapters/hanju";
import { hechalouteaAdapter } from "./adapters/hechaloutea";
import { hellomosaandnasaAdapter } from "./adapters/hellomosaandnasa";
import { hjlAdapter } from "./adapters/hjl";
import { hochia203Adapter } from "./adapters/hochia203";
import { hongyaAdapter } from "./adapters/hongya";
import { hts2012Adapter } from "./adapters/hts2012";
import { hungChuAdapter } from "./adapters/hung-chu";
import { iceunaAdapter } from "./adapters/iceuna";
import { ikiwiTeaAdapter } from "./adapters/ikiwi-tea";
import { itsoteaAdapter } from "./adapters/itsotea";
import { jaouyangAdapter } from "./adapters/jaouyang";
import { jeAdapter } from "./adapters/je";
import { jhujianAdapter } from "./adapters/jhujian";
import { jourdenessAdapter } from "./adapters/jourdeness";
import { justcutsAdapter } from "./adapters/justcuts";
import { justteaAdapter } from "./adapters/justtea";
import { kebukeAdapter } from "./adapters/kebuke";
import { kingTeaAdapter } from "./adapters/king-tea";
import { komedaAdapter } from "./adapters/komeda";
import { kumonKmAdapter } from "./adapters/kumon-km";
import { kungfuteaAdapter } from "./adapters/kungfutea";
import { kxpilatesAdapter } from "./adapters/kxpilates";
import { lanxiantingAdapter } from "./adapters/lanxianting";
import { laooCoffeeAdapter } from "./adapters/laoo-coffee";
import { laputouAdapter } from "./adapters/laputou";
import { layaAdapter } from "./adapters/laya";
import { libaispicyAdapter } from "./adapters/libaispicy";
import { liketeashopAdapter } from "./adapters/liketeashop";
import { long2001Adapter } from "./adapters/long2001";
import { longhoramenAdapter } from "./adapters/longhoramen";
import { louisaAdapter } from "./adapters/louisa";
import { maccAdapter } from "./adapters/macc";
import { macuteaAdapter } from "./adapters/macutea";
import { magicbubbleLaundryAdapter } from "./adapters/magicbubble-laundry";
import { maodaxianAdapter } from "./adapters/maodaxian";
import { mazuvillageAdapter } from "./adapters/mazuvillage";
import { mehercafeAdapter } from "./adapters/mehercafe";
import { mejAdapter } from "./adapters/mej";
import { miZhuanAdapter } from "./adapters/mi-zhuan";
import { mkCoffeeAdapter } from "./adapters/mk-coffee";
import { morewarmAdapter } from "./adapters/morewarm";
import { morningchickenAdapter } from "./adapters/morningchicken";
import { mpmmathAdapter } from "./adapters/mpmmath";
import { myHitoAdapter } from "./adapters/my-hito";
import { myhotpotAdapter } from "./adapters/myhotpot";
import { nantaiwanAdapter } from "./adapters/nantaiwan";
import { obanAdapter } from "./adapters/oban";
import { ohohYesAdapter } from "./adapters/ohoh-yes";
import { okmartAdapter } from "./adapters/okmart";
import { oldgodAdapter } from "./adapters/oldgod";
import { onenjoyAdapter } from "./adapters/onenjoy";
import { onewontonAdapter } from "./adapters/onewonton";
import { onezoteaAdapter } from "./adapters/onezotea";
import { oninoodle68Adapter } from "./adapters/oninoodle68";
import { oopsfoodyAdapter } from "./adapters/oopsfoody";
import { perfectlifeTeashopAdapter } from "./adapters/perfectlife-teashop";
import { peterlaiAdapter } from "./adapters/peterlai";
import { pigbusyAdapter } from "./adapters/pigbusy";
import { pizzarockAdapter } from "./adapters/pizzarock";
import { presoteaAdapter } from "./adapters/presotea";
import { qburgerAdapter } from "./adapters/qburger";
import { redorangeBrunchAdapter } from "./adapters/redorange-brunch";
import { redorangeFireAdapter } from "./adapters/redorange-fire";
import { royaleliteAdapter } from "./adapters/royalelite";
import { rubyAdapter } from "./adapters/ruby";
import { sdcAdapter } from "./adapters/sdc";
import { seefaAdapter } from "./adapters/seefa";
import { sesamevillageAdapter } from "./adapters/sesamevillage";
import { sevenElevenAdapter } from "./adapters/seven-eleven";
import { shangyulinAdapter } from "./adapters/shangyulin";
import { shihshennewAdapter } from "./adapters/shihshennew";
import { shiyicageAdapter } from "./adapters/shiyicage";
import { simplemartretailAdapter } from "./adapters/simplemartretail";
import { sinlisiangAdapter } from "./adapters/sinlisiang";
import { sisterwashAdapter } from "./adapters/sisterwash";
import { snapfitnessAdapter } from "./adapters/snapfitness";
import { speedyLaundryAdapter } from "./adapters/speedy-laundry";
import { spicyqueenAdapter } from "./adapters/spicyqueen";
import { sugoiShabuShabuAdapter } from "./adapters/sugoi-shabu-shabu";
import { suoyicoffeeAdapter } from "./adapters/suoyicoffee";
import { sweetydotAdapter } from "./adapters/sweetydot";
import { t4Adapter } from "./adapters/t4";
import { tactAdapter } from "./adapters/tact";
import { taijaiochinAdapter } from "./adapters/taijaiochin";
import { taiwan7teaAdapter } from "./adapters/taiwan7tea";
import { teamagichandAdapter } from "./adapters/teamagichand";
import { teashop168Adapter } from "./adapters/teashop168";
import { teatopAdapter } from "./adapters/teatop";
import { tengzhiAdapter } from "./adapters/tengzhi";
import { tianshiaAdapter } from "./adapters/tianshia";
import { tianxinfangAdapter } from "./adapters/tianxinfang";
import { tkkincAdapter } from "./adapters/tkkinc";
import { tomatoCoAdapter } from "./adapters/tomato-co";
import { tpTeaAdapter } from "./adapters/tp-tea";
import { truewin2018Adapter } from "./adapters/truewin2018";
import { tunjiangAdapter } from "./adapters/tunjiang";
import { twjdgAdapter } from "./adapters/twjdg";
import { twjspAdapter } from "./adapters/twjsp";
import { twopacAdapter } from "./adapters/twopac";
import { uWashAdapter } from "./adapters/u-wash";
import { wuTauAdapter } from "./adapters/wu-tau";
import { wuhuamaAdapter } from "./adapters/wuhuama";
import { xiaocunluweiAdapter } from "./adapters/xiaocunluwei";
import { yamahamusicAdapter } from "./adapters/yamahamusic";
import { yangguoAdapter } from "./adapters/yangguo";
import { yellowgirlAdapter } from "./adapters/yellowgirl";
import { yfctMalatangAdapter } from "./adapters/yfct-malatang";
import { yglohasAdapter } from "./adapters/yglohas";
import { yihotpotAdapter } from "./adapters/yihotpot";
import { yihuapalaceAdapter } from "./adapters/yihuapalace";
import { yilexilaundryAdapter } from "./adapters/yilexilaundry";
import { yuangiAdapter } from "./adapters/yuangi";
import { zhahunAdapter } from "./adapters/zhahun";
import { zhckuoAdapter } from "./adapters/zhckuo";
import { austinenglishFeePage } from "./feePages/austinenglish";
import { chingshinFeePage } from "./feePages/chingshin";
import { ejeFeePage } from "./feePages/eje";
import { giraffeFeePage } from "./feePages/giraffe";
import { jaouyangFeePage } from "./feePages/jaouyang";
import { kumonKmFeePage } from "./feePages/kumon-km";
import { okmartFeePage } from "./feePages/okmart";
import { sevenElevenFeePage } from "./feePages/seven-eleven";
import { simplemartretailFeePage } from "./feePages/simplemartretail";
import { teashop168FeePage } from "./feePages/teashop168";
import { tomatoCoFeePage } from "./feePages/tomato-co";
import { wuTauFeePage } from "./feePages/wu-tau";
import { yilexilaundryFeePage } from "./feePages/yilexilaundry";
import type { BrandSourceInput } from "./sourceSchema";

export const BRAND_SOURCES: BrandSourceInput[] = [
  { id: "chingshin", name: "清心福全", industry: "drink", franchiseUrl: "https://www.chingshin.tw/join.php", taxId: "80582719", hqOverride: null, adapter: chingshinAdapter, feePages: [{ url: "https://www.chingshin.tw/qa.php", adapter: chingshinFeePage }] },
  { id: "dayungs", name: "大苑子", industry: "drink", franchiseUrl: "https://www.dayungs.com/home/procedure/", taxId: "27785285", hqOverride: null, adapter: dayungsAdapter },
  { id: "macutea", name: "麻古茶坊", industry: "drink", franchiseUrl: "https://www.macutea.com.tw/recruit.php", taxId: "54213331", hqOverride: null, adapter: macuteaAdapter, feeHint: "notMentioned" },
  { id: "teamagichand", name: "茶的魔手", industry: "drink", franchiseUrl: "https://www.teamagichand.com.tw/franchisee/", taxId: null, hqOverride: null, adapter: teamagichandAdapter },
  { id: "chickilicious", name: "大上海香酥雞", industry: "fried", franchiseUrl: "https://www.chickiliciousgroup.com.tw/article-affiliate.html", taxId: null, hqOverride: null, adapter: chickiliciousAdapter },
  { id: "clwfoods", name: "協力旺", industry: "fried", franchiseUrl: "https://clwfoods.com.tw/join.php", taxId: "28329602", hqOverride: null, adapter: clwfoodsAdapter },
  { id: "sdc", name: "吮指王", industry: "fried", franchiseUrl: "https://sdc.net.tw/how-to-franchise", taxId: null, hqOverride: null, adapter: sdcAdapter },
  { id: "fatdfc", name: "胖老爹美式炸雞", industry: "fastFood", franchiseUrl: "https://www.fatdfc.com/join", taxId: "42675890", hqOverride: null, adapter: fatdfcAdapter, feeHint: "notMentioned" },
  { id: "okmart", name: "OK mart", industry: "convenience", franchiseUrl: "https://www.okmart.com.tw/alliance_system", taxId: "22853565", hqOverride: null, adapter: okmartAdapter, feePages: [{ url: "https://www.okmart.com.tw/alliance_way", adapter: okmartFeePage }] },
  { id: "seven-eleven", name: "7-ELEVEN", industry: "convenience", franchiseUrl: "https://www.7-11.com.tw/fr/index.asp", taxId: "22555003", hqOverride: null, adapter: sevenElevenAdapter, feePages: [{ url: "https://www.7-11.com.tw/fr/way.asp", adapter: sevenElevenFeePage }] },
  { id: "g100", name: "雞百分", industry: "eggCake", franchiseUrl: "https://www.g100.com.tw/zh-tw/franchise", taxId: "91036739", hqOverride: null, adapter: g100Adapter, feeHint: "notMentioned" },
  { id: "erguoto", name: "二鍋頭東山鴨頭", industry: "duckHead", franchiseUrl: "https://www.erguoto-duck.com/", taxId: null, hqOverride: null, adapter: erguotoAdapter },
  { id: "yellowgirl", name: "黃毛丫頭", industry: "duckHead", franchiseUrl: "https://yellowgirl.tw/zh/franchise", taxId: null, hqOverride: null, adapter: yellowgirlAdapter },
  { id: "hongya", name: "弘爺漢堡", industry: "breakfast", franchiseUrl: "https://www.hongya88.com.tw/TW/Join/Join", taxId: "97220043", hqOverride: null, adapter: hongyaAdapter, feeHint: "notMentioned" },
  { id: "laya", name: "拉亞漢堡", industry: "breakfast", franchiseUrl: "https://www.laya.com.tw/join/", taxId: "28813605", hqOverride: null, adapter: layaAdapter, feeHint: "notMentioned" },
  { id: "macc", name: "早安美芝城", industry: "breakfast", franchiseUrl: "https://www.macc.com.tw/franchise_feature.php", taxId: "86744304", hqOverride: null, adapter: maccAdapter },
  { id: "qburger", name: "Q Burger", industry: "breakfast", franchiseUrl: "https://www.qburger.com.tw/page/franchise-info", taxId: "54714095", hqOverride: null, adapter: qburgerAdapter, feeHint: "notMentioned" },
  { id: "cama", name: "cama café", industry: "coffee", franchiseUrl: "https://www.camacafe.com/Franchise/6", taxId: "53353122", hqOverride: null, adapter: camaAdapter, feeHint: "notMentioned" },
  { id: "louisa", name: "路易莎咖啡", industry: "coffee", franchiseUrl: "https://www.louisacoffee.co/franchise", taxId: "54857699", hqOverride: null, adapter: louisaAdapter, feeHint: "notMentioned" },
  { id: "citywash", name: "city-wash", industry: "laundry", franchiseUrl: "https://www.city-wash.com/", taxId: "16485796", hqOverride: null, adapter: citywashAdapter },
  { id: "mej", name: "美衣潔", industry: "laundry", franchiseUrl: "https://mej.com.tw/", taxId: "53832030", hqOverride: null, adapter: mejAdapter },
  { id: "sisterwash", name: "洗思特", industry: "laundry", franchiseUrl: "https://www.sisterwash.com/join.htm", taxId: null, hqOverride: null, adapter: sisterwashAdapter },
  { id: "kebuke", name: "可不可熟成紅茶", industry: "drink", franchiseUrl: "https://kebuke.com/franchise/domestic/", taxId: "54231252", hqOverride: null, adapter: kebukeAdapter, feeHint: "notMentioned" },
  { id: "chatime", name: "日出茶太 Chatime", industry: "drink", franchiseUrl: "https://www.chatime.com.tw/zh/franchise-2/", taxId: null, hqOverride: null, adapter: chatimeAdapter },
  { id: "teatop", name: "TEA TOP 第一味", industry: "drink", franchiseUrl: "https://www.teatop.com.tw/franchise/", taxId: "28962490", hqOverride: null, adapter: teatopAdapter, feeHint: "notMentioned" },
  { id: "8yotea", name: "八曜和茶", industry: "drink", franchiseUrl: "https://8yotea.com/affiliate-area/", taxId: "59326881", hqOverride: null, adapter: brand8yoteaAdapter, feeHint: "imageOnly" },
  { id: "presotea", name: "鮮茶道", industry: "drink", franchiseUrl: "https://www.presotea.com/franchise", taxId: "28408922", hqOverride: null, adapter: presoteaAdapter, feeHint: "notMentioned" },
  { id: "tp-tea", name: "茶湯會 TP TEA", industry: "drink", franchiseUrl: "https://tw.tp-tea.com/join/", taxId: "27817792", hqOverride: null, adapter: tpTeaAdapter, feeHint: "notMentioned" },
  { id: "t4", name: "T4清茶達人", industry: "drink", franchiseUrl: "https://www.t4.com.tw/franchising1.php", taxId: "24216873", hqOverride: null, adapter: t4Adapter, feeHint: "notMentioned" },
  { id: "daydaydrinks1", name: "日日裝茶", industry: "drink", franchiseUrl: "https://daydaydrinks1.com/affiliate/", taxId: null, hqOverride: null, adapter: daydaydrinks1Adapter },
  { id: "twopac", name: "2派克雞排", industry: "fried", franchiseUrl: "https://www.twopac.com.tw/franchise", taxId: "24357660", hqOverride: null, adapter: twopacAdapter, feeHint: "notMentioned" },
  { id: "devil-df", name: "惡魔雞排", industry: "fried", franchiseUrl: "https://www.devil-df.com.tw/join.php", taxId: null, hqOverride: null, adapter: devilDfAdapter },
  { id: "tengzhi", name: "騰之雞排", industry: "fried", franchiseUrl: "https://tengzhi.tw/", taxId: "93376396", hqOverride: null, adapter: tengzhiAdapter },
  { id: "sinlisiang", name: "國哥炸雞雞排", industry: "fried", franchiseUrl: "https://www.sinlisiang.com.tw/franchise.htm", taxId: "54553204", hqOverride: null, adapter: sinlisiangAdapter, feeHint: "notMentioned" },
  { id: "cheogajip", name: "起家雞 Cheogajip", industry: "fried", franchiseUrl: "https://www.cheogajip.com.tw/franchisee/", taxId: "42655058", hqOverride: null, adapter: cheogajipAdapter, feeHint: "notMentioned" },
  { id: "applefriedchicken", name: "蘋果雞鹹酥雞", industry: "fried", franchiseUrl: "https://www.applefriedchicken.com/", taxId: null, hqOverride: null, adapter: applefriedchickenAdapter },
  { id: "dicos", name: "德克士 Dicos", industry: "fastFood", franchiseUrl: "https://www.dicos.com.tw/autopage/3/apply-dicos-franchise", taxId: "54165767", hqOverride: null, adapter: dicosAdapter, feeHint: "notMentioned" },
  { id: "tkkinc", name: "頂呱呱", industry: "fastFood", franchiseUrl: "https://www.tkkinc.com.tw/QA.html", taxId: "22368753", hqOverride: null, adapter: tkkincAdapter, feeHint: "notMentioned" },
  { id: "hambdas", name: "漢堡大師", industry: "fastFood", franchiseUrl: "https://www.hambdas.com/%E6%97%A9%E9%A4%90%E5%BA%97%E5%8A%A0%E7%9B%9F/", taxId: "25188500", hqOverride: null, adapter: hambdasAdapter },
  { id: "simplemartretail", name: "美廉社", industry: "convenience", franchiseUrl: "https://www.simplemartretail.com/%e9%80%a3%e9%8e%96%e5%8a%a0%e7%9b%9f/%e5%8a%a0%e7%9b%9f%e5%84%aa%e5%8b%a2/", taxId: "54164937", hqOverride: null, adapter: simplemartretailAdapter, feePages: [{ url: "https://www.simplemartretail.com/%E9%80%A3%E9%8E%96%E5%8A%A0%E7%9B%9F/%E5%8A%A0%E7%9B%9F%E4%BB%8B%E7%B4%B9/", adapter: simplemartretailFeePage }] },
  { id: "oban", name: "大判燒", industry: "eggCake", franchiseUrl: "https://www.oban.com.tw/service/a1", taxId: null, hqOverride: null, adapter: obanAdapter },
  { id: "fun-way", name: "粉味車輪餅", industry: "eggCake", franchiseUrl: "https://www.fun-way.com.tw/", taxId: null, hqOverride: null, adapter: funWayAdapter },
  { id: "cityburger", name: "城市漢堡", industry: "breakfast", franchiseUrl: "https://cityburger.com.tw/join", taxId: "54938525", hqOverride: null, adapter: cityburgerAdapter },
  { id: "morningchicken", name: "早安公雞", industry: "breakfast", franchiseUrl: "https://www.morningchicken.com.tw/franchise/", taxId: "60379180", hqOverride: null, adapter: morningchickenAdapter },
  { id: "yuangi", name: "元氣早午餐", industry: "breakfast", franchiseUrl: "https://www.yuangi.com.tw/franchise_policy.php", taxId: null, hqOverride: null, adapter: yuangiAdapter },
  { id: "apple203", name: "蘋果203早午餐", industry: "breakfast", franchiseUrl: "https://apple203.com.tw/store", taxId: "54363176", hqOverride: null, adapter: apple203Adapter, feeHint: "notMentioned" },
  { id: "laoo-coffee", name: "老窩咖啡", industry: "coffee", franchiseUrl: "https://laoo-coffee.com.tw/franchise/", taxId: "42766505", hqOverride: null, adapter: laooCoffeeAdapter, feeHint: "notMentioned" },
  { id: "komeda", name: "客美多咖啡", industry: "coffee", franchiseUrl: "https://komeda.com.tw/join_us", taxId: "50895094", hqOverride: null, adapter: komedaAdapter, feeHint: "notMentioned" },
  { id: "barista", name: "西雅圖極品咖啡", industry: "coffee", franchiseUrl: "https://www.barista.com.tw/Home/Join", taxId: "97433067", hqOverride: null, adapter: baristaAdapter },
  { id: "suoyicoffee", name: "所以咖啡", industry: "coffee", franchiseUrl: "https://suoyicoffee.com/franchise.html", taxId: null, hqOverride: null, adapter: suoyicoffeeAdapter },
  { id: "mehercafe", name: "米賀咖啡", industry: "coffee", franchiseUrl: "https://mehercafe.com/topics/branding-alliance", taxId: null, hqOverride: null, adapter: mehercafeAdapter },
  { id: "yglohas", name: "揚格樂活", industry: "laundry", franchiseUrl: "https://yglohas.com.tw/affiliate/", taxId: "91034417", hqOverride: null, adapter: yglohasAdapter, feeHint: "notMentioned" },
  { id: "eje", name: "衣潔", industry: "laundry", franchiseUrl: "https://www.eje.com.tw/join.html", taxId: "28579278", hqOverride: null, adapter: ejeAdapter, feePages: [{ url: "https://www.eje.com.tw/entrepreneurship.html", adapter: ejeFeePage }] },
  { id: "magicbubble-laundry", name: "魔彩自助洗衣", industry: "laundry", franchiseUrl: "https://www.magicbubble-laundry.com/joinus.html", taxId: null, hqOverride: null, adapter: magicbubbleLaundryAdapter },
  { id: "3good", name: "三顧茅廬", industry: "braised", franchiseUrl: "https://www.3good.org.tw/franchise", taxId: "28957877", hqOverride: null, adapter: brand3goodAdapter, feeHint: "imageOnly" },
  { id: "ciaowin", name: "潮味決", industry: "braised", franchiseUrl: "https://www.ciaowin.com/about2/17", taxId: "66510406", hqOverride: null, adapter: ciaowinAdapter, feeHint: "notMentioned" },
  { id: "tianshia", name: "桶江軍(桶一天下)", industry: "braised", franchiseUrl: "https://tianshia.com.tw/join/", taxId: null, hqOverride: null, adapter: tianshiaAdapter },
  { id: "hts2012", name: "惠添香滷味", industry: "braised", franchiseUrl: "https://hts2012.com/", taxId: null, hqOverride: null, adapter: hts2012Adapter },
  { id: "xiaocunluwei", name: "小村滷味", industry: "braised", franchiseUrl: "https://xiaocunluwei.com/paper/other_page.php?id=9101", taxId: null, hqOverride: null, adapter: xiaocunluweiAdapter },
  { id: "chun8888", name: "醇滷味", industry: "braised", franchiseUrl: "https://www.chun8888.com/paper/other_page.php?id=14158", taxId: null, hqOverride: null, adapter: chun8888Adapter },
  { id: "shihshennew", name: "食神滷味", industry: "braised", franchiseUrl: "https://www.shihshennew.com.tw/join.php", taxId: "54099697", hqOverride: null, adapter: shihshennewAdapter, feeHint: "imageOnly" },
  { id: "pigbusy", name: "小豬很忙蔬果滷味", industry: "braised", franchiseUrl: "https://pigbusy.com/join-25/", taxId: null, hqOverride: null, adapter: pigbusyAdapter },
  { id: "yangguo", name: "養鍋石頭涮涮鍋", industry: "hotpot", franchiseUrl: "https://www.yangguo.com.tw/franchise", taxId: "60282860", hqOverride: null, adapter: yangguoAdapter, feeHint: "notMentioned" },
  { id: "sugoi-shabu-shabu", name: "蔬鍋藝", industry: "hotpot", franchiseUrl: "https://sugoi-shabu-shabu.tw/%E5%8A%A0%E7%9B%9F%E5%B0%88%E5%8D%80/", taxId: null, hqOverride: null, adapter: sugoiShabuShabuAdapter },
  { id: "myhotpot", name: "売鍋", industry: "hotpot", franchiseUrl: "https://www.myhotpot.com.tw/%e5%8a%a0%e7%9b%9f%e5%89%b5%e6%a5%ad/", taxId: "90570516", hqOverride: null, adapter: myhotpotAdapter, feeHint: "imageOnly" },
  { id: "8funyay", name: "八方悅鍋物", industry: "hotpot", franchiseUrl: "https://8funyay.com/join-us/", taxId: null, hqOverride: null, adapter: brand8funyayAdapter, feeHint: "notMentioned" },
  { id: "lanxianting", name: "藍象廷泰式火鍋", industry: "hotpot", franchiseUrl: "https://www.lanxianting.com.tw/affiliate/index.php?index_id=24", taxId: null, hqOverride: null, adapter: lanxiantingAdapter },
  { id: "giraffe", name: "長頸鹿美語", industry: "education", franchiseUrl: "https://giraffe.com.tw/franchise/", taxId: "86323471", hqOverride: null, adapter: giraffeAdapter, feePages: [{ url: "https://giraffe.com.tw/%E3%80%8C%E8%87%AA%E5%B7%B1%E5%89%B5%E6%A5%AD%E3%80%8Dvs%E3%80%8C%E5%8A%A0%E7%9B%9F%E3%80%8D%E5%B7%AE%E5%9C%A8%E5%93%AA%EF%BC%9F5-%E5%A4%A7%E9%9D%A2%E5%90%91%E5%AE%8C%E6%95%B4%E6%AF%94%E8%BC%83/", adapter: giraffeFeePage }] },
  { id: "yihuapalace", name: "移花宮古法頭湯舒養", industry: "beauty", franchiseUrl: "https://www.yihuapalace.com/franchise/", taxId: null, hqOverride: null, adapter: yihuapalaceAdapter },
  { id: "curves", name: "Curves可爾姿", industry: "fitness", franchiseUrl: "https://www.curves.com.tw/join", taxId: "66481177", hqOverride: null, adapter: curvesAdapter, feeHint: "notMentioned" },
  { id: "anytimefitness", name: "Anytime Fitness", industry: "fitness", franchiseUrl: "https://franchise-anytimefitnessasia.com/taiwan", taxId: null, hqOverride: null, adapter: anytimefitnessAdapter },
  { id: "morewarm", name: "莫忘鯛魚燒", industry: "eggCake", franchiseUrl: "https://www.morewarm.com.tw/service/4", taxId: "83583712", hqOverride: null, adapter: morewarmAdapter, feeHint: "notMentioned" },
  { id: "fishcroissant", name: "尋蜜可頌鯛", industry: "eggCake", franchiseUrl: "https://www.fishcroissant.com/paper/other_page.php?id=2038", taxId: "82995526", hqOverride: null, adapter: fishcroissantAdapter },
  { id: "mazuvillage", name: "中壢馬祖新村", industry: "eggCake", franchiseUrl: "https://www.mazuvillage.com/franchise/", taxId: null, hqOverride: null, adapter: mazuvillageAdapter },
  { id: "canthelp", name: "CAN'T HELP(元沏國際)", industry: "eggCake", franchiseUrl: "https://www.canthelp.com.tw/franchise/", taxId: "83586083", hqOverride: null, adapter: canthelpAdapter, feeHint: "imageOnly" },
  { id: "chaorui", name: "超瑞機器(快洗可得、泡泡先生)", industry: "laundry", franchiseUrl: "https://www.chaorui.com.tw/join.html", taxId: "21266595", hqOverride: null, adapter: chaoruiAdapter },
  { id: "wu-tau", name: "悟饕池上飯包", industry: "bento", franchiseUrl: "https://www.wu-tau.com/join_features.php", taxId: "22004085", hqOverride: null, adapter: wuTauAdapter, feePages: [{ url: "https://www.wu-tau.com/join_type.php", adapter: wuTauFeePage }] },
  { id: "ohoh-yes", name: "大呼過癮", industry: "hotpot", franchiseUrl: "https://www.ohoh-yes.com.tw/zh-tw/join", taxId: "80575554", hqOverride: null, adapter: ohohYesAdapter },
  { id: "oldgod", name: "老先覺麻辣窯燒鍋", industry: "hotpot", franchiseUrl: "https://www.oldgod.com.tw/about2/4", taxId: "29151110", hqOverride: null, adapter: oldgodAdapter, feeHint: "notMentioned" },
  { id: "je", name: "佳音英語", industry: "education", franchiseUrl: "https://je.joy.com.tw/franchise", taxId: "97456687", hqOverride: null, adapter: jeAdapter, feeHint: "notMentioned" },
  { id: "kumon-km", name: "公文式", industry: "education", franchiseUrl: "https://www.kumon-km.com.tw/franchise/join/join.jsp", taxId: "52404664", hqOverride: null, adapter: kumonKmAdapter, feePages: [{ url: "https://www.kumon-km.com.tw/franchise/investment/investment.jsp", adapter: kumonKmFeePage }] },
  { id: "yamahamusic", name: "山葉音樂教室", industry: "education", franchiseUrl: "https://www.yamahamusic.tw/yms/music-lesson/franchise", taxId: "97170000", hqOverride: null, adapter: yamahamusicAdapter, feeHint: "notMentioned" },
  { id: "jourdeness", name: "佐登妮絲", industry: "beauty", franchiseUrl: "https://www.jourdeness.com.tw/tw/news/content/join-jourdeness", taxId: "89826011", hqOverride: null, adapter: jourdenessAdapter, feeHint: "notMentioned" },
  { id: "snapfitness", name: "Snap Fitness", industry: "fitness", franchiseUrl: "https://www.snapfitness.com/tw/why-franchise-with-snap-fitness", taxId: null, hqOverride: null, adapter: snapfitnessAdapter },
  { id: "comebuy2002", name: "COMEBUY", industry: "drink", franchiseUrl: "https://www.comebuy2002.com.tw/join/Franchising_Now/", taxId: "24483673", hqOverride: null, adapter: comebuy2002Adapter, feeHint: "notMentioned" },
  { id: "shangyulin", name: "上宇林", industry: "drink", franchiseUrl: "https://www.shangyulin.com.tw/franchise", taxId: "64815939", hqOverride: null, adapter: shangyulinAdapter, feeHint: "notMentioned" },
  { id: "kungfutea", name: "功夫茶", industry: "drink", franchiseUrl: "https://www.kungfutea.com.tw/franchise/franchise-flow__1/", taxId: "24424513", hqOverride: null, adapter: kungfuteaAdapter, feeHint: "notMentioned" },
  { id: "teashop168", name: "喫茶小舖", industry: "drink", franchiseUrl: "https://www.teashop168.com.tw/affiliate/", taxId: "42676096", hqOverride: null, adapter: teashop168Adapter, feePages: [{ url: "https://www.teashop168.com.tw/affiliate/index.php?index_id=35", adapter: teashop168FeePage }] },
  { id: "damingtea", name: "大茗本位製茶堂", industry: "drink", franchiseUrl: "https://www.damingtea.com.tw/franchise/qualifications/", taxId: null, hqOverride: null, adapter: damingteaAdapter },
  { id: "hechaloutea", name: "鶴茶樓", industry: "drink", franchiseUrl: "https://hechaloutea.com.tw/franchisee/", taxId: "60619707", hqOverride: null, adapter: hechalouteaAdapter, feeHint: "notMentioned" },
  { id: "guiji-group", name: "龜記茗品", industry: "drink", franchiseUrl: "https://guiji-group.com/join-us", taxId: null, hqOverride: null, adapter: guijiGroupAdapter },
  { id: "brianblacktea", name: "布萊恩紅茶", industry: "drink", franchiseUrl: "https://www.brianblacktea.com.tw/profile4-tchinese.html", taxId: "54576369", hqOverride: null, adapter: brianblackteaAdapter, feeHint: "notMentioned" },
  { id: "aniceholiday", name: "一沐日", industry: "drink", franchiseUrl: "https://www.aniceholiday.com.tw/join", taxId: null, hqOverride: null, adapter: aniceholidayAdapter },
  { id: "liketeashop", name: "老賴茶棧", industry: "drink", franchiseUrl: "https://www.liketeashop.com/tw/join-us", taxId: "82894169", hqOverride: null, adapter: liketeashopAdapter, feeHint: "notMentioned" },
  { id: "chanung", name: "水巷茶弄", industry: "drink", franchiseUrl: "https://www.chanung.com.tw/service", taxId: "28599990", hqOverride: null, adapter: chanungAdapter, feeHint: "notMentioned" },
  { id: "onezotea", name: "丸作食茶", industry: "drink", franchiseUrl: "https://www.onezotea.com/franchise.html", taxId: "24679466", hqOverride: null, adapter: onezoteaAdapter, feeHint: "notMentioned" },
  { id: "perfectlife-teashop", name: "花好月圓", industry: "drink", franchiseUrl: "https://www.perfectlife-teashop.com/franchise/franchise/", taxId: null, hqOverride: null, adapter: perfectlifeTeashopAdapter },
  { id: "taiwan7tea", name: "七盞茶", industry: "drink", franchiseUrl: "https://www.taiwan7tea.com.tw/eforms.php?lang=tw&tb=1", taxId: "50840541", hqOverride: null, adapter: taiwan7teaAdapter, feeHint: "notMentioned" },
  { id: "king-tea", name: "國王的茶", industry: "drink", franchiseUrl: "https://www.king-tea.com/Info/200.html?l1=9008", taxId: null, hqOverride: null, adapter: kingTeaAdapter },
  { id: "ikiwi-tea", name: "ikiwi趣味果飲", industry: "drink", franchiseUrl: "https://www.ikiwi-tea.com/join.php", taxId: "53841919", hqOverride: null, adapter: ikiwiTeaAdapter, feeHint: "notMentioned" },
  { id: "itsotea", name: "一手私藏世界紅茶", industry: "drink", franchiseUrl: "https://www.itsotea.com/join_process.php", taxId: null, hqOverride: null, adapter: itsoteaAdapter },
  { id: "all-red", name: "全紅古早味紅茶", industry: "drink", franchiseUrl: "https://www.all-red.com.tw/%E5%8A%A0%E7%9B%9F%E5%B0%88%E5%8D%80/", taxId: "53256917", hqOverride: null, adapter: allRedAdapter, feeHint: "notMentioned" },
  { id: "georgpeck", name: "喬治派克", industry: "drink", franchiseUrl: "https://www.georgpeck.com/Info/201.html?k=2&l1=1207", taxId: "54591495", hqOverride: null, adapter: georgpeckAdapter, feeHint: "notMentioned" },
  { id: "truewin2018", name: "TrueWin初韻", industry: "drink", franchiseUrl: "https://truewin2018.com.tw/join", taxId: "42946675", hqOverride: null, adapter: truewin2018Adapter, feeHint: "notMentioned" },
  { id: "zhckuo", name: "正好吃郭鹽酥雞", industry: "fried", franchiseUrl: "https://www.zhckuo.com/news/index.php?group_id=8535", taxId: "93572881", hqOverride: null, adapter: zhckuoAdapter },
  { id: "long2001", name: "龍鹽酥雞", industry: "fried", franchiseUrl: "https://long2001.com/%E5%8A%A0%E7%9B%9F%E5%89%B5%E6%A5%AD/", taxId: "54992631", hqOverride: null, adapter: long2001Adapter },
  { id: "chickaron", name: "雞排本色", industry: "fried", franchiseUrl: "https://www.chickaron.com/franchisee.php", taxId: null, hqOverride: null, adapter: chickaronAdapter },
  { id: "redorange-fire", name: "火岩堂炙燒雞排", industry: "fried", franchiseUrl: "https://www.redorange.com.tw/fire/join/", taxId: "52551270", hqOverride: null, adapter: redorangeFireAdapter },
  { id: "zhahun", name: "炸魂雞排", industry: "fried", franchiseUrl: "https://zhahun.tw/page/%E5%8A%A0%E7%9B%9F%E8%B3%87%E8%A8%8A", taxId: null, hqOverride: null, adapter: zhahunAdapter },
  { id: "cpfc2001", name: "昌平炸雞", industry: "fried", franchiseUrl: "https://cpfc2001.com/join-franchise.html", taxId: "60263646", hqOverride: null, adapter: cpfc2001Adapter },
  { id: "redorange-brunch", name: "紅橘子精緻早午餐", industry: "breakfast", franchiseUrl: "https://www.redorange.com.tw/redorange/join/", taxId: "52551270", hqOverride: null, adapter: redorangeBrunchAdapter, feeHint: "notMentioned" },
  { id: "twjsp", name: "呷尚寶", industry: "breakfast", franchiseUrl: "https://www.twjsp.com.tw/franchise", taxId: null, hqOverride: null, adapter: twjspAdapter },
  { id: "onenjoy", name: "萬佳鄉", industry: "breakfast", franchiseUrl: "https://onenjoy.com.tw/franchisee-join-us-enquiry", taxId: "80396757", hqOverride: null, adapter: onenjoyAdapter, feeHint: "notMentioned" },
  { id: "tomato-co", name: "蕃茄村", industry: "breakfast", franchiseUrl: "https://tomato-co.com.tw/be-allies/", taxId: "28757667", hqOverride: null, adapter: tomatoCoAdapter, feePages: [{ url: "https://tomato-co.com.tw/國內加盟申請/", adapter: tomatoCoFeePage }] },
  { id: "oopsfoody", name: "歐浮找餐", industry: "breakfast", franchiseUrl: "https://www.oopsfoody.com/paper/other_page.php?id=5509", taxId: "83606095", hqOverride: null, adapter: oopsfoodyAdapter, feeHint: "notMentioned" },
  { id: "my-hito", name: "喜得炭火燒三明治", industry: "breakfast", franchiseUrl: "https://my-hito.com.tw/join-desc/", taxId: null, hqOverride: null, adapter: myHitoAdapter },
  { id: "cometrue-coffee", name: "成真咖啡", industry: "coffee", franchiseUrl: "https://www.cometrue-coffee.com/franchise", taxId: "54898538", hqOverride: null, adapter: cometrueCoffeeAdapter, feeHint: "notMentioned" },
  { id: "coffeexcoffee", name: "咖啡平方", industry: "coffee", franchiseUrl: "https://www.coffeexcoffee.com.tw/paper/other_page.php?id=13985", taxId: null, hqOverride: null, adapter: coffeexcoffeeAdapter },
  { id: "mk-coffee", name: "馬克老爹", industry: "coffee", franchiseUrl: "https://www.mk-coffee.tw/franchisestore", taxId: "24378068", hqOverride: null, adapter: mkCoffeeAdapter, feeHint: "notMentioned" },
  { id: "donutes", name: "多那之", industry: "dessert", franchiseUrl: "https://www.donutes.com.tw/donutes/tw/franchise", taxId: "59248513", hqOverride: null, adapter: donutesAdapter, feeHint: "notMentioned" },
  { id: "libaispicy", name: "木子白麻辣燙", industry: "braised", franchiseUrl: "https://libaispicy.com/%e5%8a%a0%e7%9b%9f%e5%89%b5%e6%a5%ad/", taxId: "90570516", hqOverride: null, adapter: libaispicyAdapter, feeHint: "imageOnly" },
  { id: "chuanzueisiang", name: "川醉湘麻辣燙", industry: "braised", franchiseUrl: "https://www.chuanzueisiang.com/paper/Spicy01.php", taxId: "52874139", hqOverride: null, adapter: chuanzueisiangAdapter },
  { id: "laputou", name: "人生辣舖頭(鋪頭冷滷味)", industry: "braised", franchiseUrl: "https://laputou.com/paper/contact_index.php?title_id=15532", taxId: "90346497", hqOverride: null, adapter: laputouAdapter },
  { id: "full-food", name: "滿大碗滷味", industry: "braised", franchiseUrl: "https://www.full-food.com.tw/join.php", taxId: null, hqOverride: null, adapter: fullFoodAdapter },
  { id: "ba-dou-yao", name: "巴豆夭百元美味鍋物", industry: "hotpot", franchiseUrl: "https://www.ba-dou-yao.com/paper/other_page.php?id=13783", taxId: null, hqOverride: null, adapter: baDouYaoAdapter },
  { id: "jhujian", name: "築間幸福鍋物", industry: "hotpot", franchiseUrl: "https://www.jhujian.com.tw/tw/partner", taxId: "83293333", hqOverride: null, adapter: jhujianAdapter, feeHint: "notMentioned" },
  { id: "spicyqueen", name: "麻辣天后炒香鍋", industry: "hotpot", franchiseUrl: "https://www.spicyqueen.com.tw/define.php?new_sn=24660", taxId: "54558860", hqOverride: null, adapter: spicyqueenAdapter, feeHint: "notMentioned" },
  { id: "baoshen", name: "寶神日式涮涮鍋", industry: "hotpot", franchiseUrl: "https://www.baoshen.com.tw/product.html", taxId: null, hqOverride: null, adapter: baoshenAdapter },
  { id: "hanju", name: "寒聚精緻鍋物", industry: "hotpot", franchiseUrl: "https://www.hanju.tw/pages/%E5%AF%92%E8%81%9A%E9%A4%90%E9%A3%B2%E9%9B%86%E5%9C%98-copy", taxId: null, hqOverride: null, adapter: hanjuAdapter },
  { id: "u-wash", name: "速喜樂 U-Wash", industry: "laundry", franchiseUrl: "https://www.u-wash.com.tw/affiliate", taxId: "50812290", hqOverride: null, adapter: uWashAdapter },
  { id: "speedy-laundry", name: "快洗可得自助洗衣", industry: "laundry", franchiseUrl: "https://www.speedy-laundry.com/custom.html", taxId: "16485796", hqOverride: null, adapter: speedyLaundryAdapter, feeHint: "notMentioned" },
  { id: "chuanci", name: "衣必洗自助洗衣", industry: "laundry", franchiseUrl: "https://chuanci.com.tw/index.jsp?exec=infopage/view&changId=5", taxId: "80449425", hqOverride: null, adapter: chuanciAdapter, feeHint: "notMentioned" },
  { id: "austinenglish", name: "奧斯汀美語", industry: "education", franchiseUrl: "https://austinenglish.com.tw/franchise/", taxId: "45115359", hqOverride: null, adapter: austinenglishAdapter, feePages: [{ url: "https://austinenglish.com.tw/奧斯汀美語加盟/", adapter: austinenglishFeePage }] },
  { id: "mpmmath", name: "MPM數學", industry: "education", franchiseUrl: "https://www.mpmmath.com.tw/index.php/joinus/", taxId: null, hqOverride: null, adapter: mpmmathAdapter },
  { id: "sesamevillage", name: "芝麻街美語", industry: "education", franchiseUrl: "https://www.sesamevillage.tw/join.html", taxId: "80524303", hqOverride: null, adapter: sesamevillageAdapter, feeHint: "notMentioned" },
  { id: "tact", name: "台灣拓人個別指導", industry: "education", franchiseUrl: "https://www.tact.com.tw/franchise/", taxId: "29031501", hqOverride: null, adapter: tactAdapter },
  { id: "eagletw", name: "弋果兒童美語", industry: "education", franchiseUrl: "https://www.eagletw.com/tw/franchising/philosophy", taxId: "16981768", hqOverride: null, adapter: eagletwAdapter, feeHint: "notMentioned" },
  { id: "jaouyang", name: "朝揚補習班", industry: "education", franchiseUrl: "https://www.jaouyang.com/article.php?lang=tw&tb=12&ot=all", taxId: "25066767", hqOverride: null, adapter: jaouyangAdapter, feePages: [{ url: "https://www.jaouyang.com/article_d.php?lang=tw&tb=12&id=330&ot=all", adapter: jaouyangFeePage }] },
  { id: "royalelite", name: "皇家菁英美語", industry: "education", franchiseUrl: "https://royalelite.com.tw/website/join/advantages", taxId: null, hqOverride: null, adapter: royaleliteAdapter },
  { id: "hellomosaandnasa", name: "愛美語", industry: "education", franchiseUrl: "https://www.hellomosaandnasa.com/website/franchise", taxId: "86921096", hqOverride: null, adapter: hellomosaandnasaAdapter, feeHint: "notMentioned" },
  { id: "dannykids", name: "丹尼互動美語 Danny Kids", industry: "education", franchiseUrl: "https://www.dannykids.com.tw/join.php", taxId: null, hqOverride: null, adapter: dannykidsAdapter },
  { id: "yfct-malatang", name: "一飛沖天麻辣燙", industry: "braised", franchiseUrl: "https://yfct-malatang.com/paper/other_select_index.php?title_id=15495&group_id=1222", taxId: null, hqOverride: null, adapter: yfctMalatangAdapter },
  { id: "daruton", name: "大滷桶", industry: "braised", franchiseUrl: "https://www.daruton.com.tw/join.html", taxId: null, hqOverride: null, adapter: darutonAdapter },
  { id: "yihotpot", name: "藝鍋物", industry: "hotpot", franchiseUrl: "https://www.yihotpot.com.tw/service/4", taxId: null, hqOverride: null, adapter: yihotpotAdapter },
  { id: "yilexilaundry", name: "衣樂洗", industry: "laundry", franchiseUrl: "https://www.yilexilaundry.com.tw/join/", taxId: "54609474", hqOverride: null, adapter: yilexilaundryAdapter, feePages: [{ url: "https://www.yilexilaundry.com.tw/faq/", adapter: yilexilaundryFeePage }] },
  { id: "ez-laundry", name: "酵速工坊自助洗衣", industry: "laundry", franchiseUrl: "https://www.ez-laundry.com.tw/article.php?new_csn=1000&lang=TS", taxId: null, hqOverride: null, adapter: ezLaundryAdapter },
  { id: "alliance-laundry", name: "洗衣美學(宏宇洗衣設備)", industry: "laundry", franchiseUrl: "https://alliance-laundry.com.tw/support-%e8%87%aa%e5%8a%a9%e6%b4%97%e8%a1%a3%e8%a8%ad%e5%82%99%e5%8a%a0%e7%9b%9f/", taxId: "93380791", hqOverride: null, adapter: allianceLaundryAdapter },
  { id: "ruby", name: "徐薇英文", industry: "education", franchiseUrl: "https://www.ruby.com.tw/join_advantage.php", taxId: "16178452", hqOverride: null, adapter: rubyAdapter, feeHint: "notMentioned" },
  { id: "peterlai", name: "常春藤英語", industry: "education", franchiseUrl: "https://www.peterlai.com.tw/?FID=11", taxId: "80173427", hqOverride: null, adapter: peterlaiAdapter, feeHint: "notMentioned" },
  { id: "wuhuama", name: "五花馬水餃館", industry: "noodles", franchiseUrl: "https://tw.wuhuama.biz/start-a-business", taxId: "28927190", hqOverride: null, adapter: wuhuamaAdapter },
  { id: "tunjiang", name: "豚將日本拉麵", industry: "noodles", franchiseUrl: "https://www.tunjiang.com.tw/news.php?cID=4", taxId: "53583784", hqOverride: null, adapter: tunjiangAdapter, feeHint: "notMentioned" },
  { id: "hochia203", name: "好呷拉麵", industry: "noodles", franchiseUrl: "https://www.hochia203.com/join_us.html", taxId: "00089155", hqOverride: null, adapter: hochia203Adapter, feeHint: "notMentioned" },
  { id: "onewonton", name: "壹品香扁食", industry: "noodles", franchiseUrl: "https://www.onewonton.com/\u52a0\u76df\u5c08\u5340", taxId: null, hqOverride: null, adapter: onewontonAdapter },
  { id: "tianxinfang", name: "天心坊湯包", industry: "noodles", franchiseUrl: "https://tianxinfang.tw/franchise/", taxId: "59217271", hqOverride: null, adapter: tianxinfangAdapter },
  { id: "shiyicage", name: "石一籠湯包", industry: "noodles", franchiseUrl: "https://www.shiyicage.com.tw/joining.html", taxId: null, hqOverride: null, adapter: shiyicageAdapter },
  { id: "baoximantou", name: "包囍饅頭", industry: "noodles", franchiseUrl: "https://baoximantou.club/franchise", taxId: "60487261", hqOverride: null, adapter: baoximantouAdapter },
  { id: "longhoramen", name: "滝禾製麵所", industry: "noodles", franchiseUrl: "https://longhoramen.com/%e5%8a%a0%e7%9b%9f%e8%b3%87%e8%a8%8a/", taxId: "50820117", hqOverride: null, adapter: longhoramenAdapter, feeHint: "notMentioned" },
  { id: "oninoodle68", name: "二鬼麵舖", industry: "noodles", franchiseUrl: "https://oninoodle68.com/joins/", taxId: null, hqOverride: null, adapter: oninoodle68Adapter },
  { id: "taijaiochin", name: "泰愛餡", industry: "noodles", franchiseUrl: "https://www.taijaiochin.com/paper/other_select_index.php?title_id=8028&group_id=635", taxId: "90438334", hqOverride: null, adapter: taijaiochinAdapter },
  { id: "maodaxian", name: "冒大仙冒菜麻辣燙", industry: "noodles", franchiseUrl: "https://maodaxian.com.tw/%e5%8a%a0%e7%9b%9f%e5%86%92%e5%a4%a7%e4%bb%99/", taxId: "90268210", hqOverride: null, adapter: maodaxianAdapter, feeHint: "notMentioned" },
  { id: "hung-chu", name: "二春外鍋燒意麵", industry: "noodles", franchiseUrl: "https://www.hung-chu.com/paper/other_page.php?id=5522", taxId: "90026240", hqOverride: null, adapter: hungChuAdapter },
  { id: "blackball", name: "黑丸嫩仙草", industry: "dessert", franchiseUrl: "https://www.blackball.com.tw/pages/\u52a0\u76df\u9ed1\u4e38", taxId: "28869972", hqOverride: null, adapter: blackballAdapter },
  { id: "iceuna", name: "冰封仙果 ICE UNA", industry: "dessert", franchiseUrl: "https://www.iceuna.com/franchise_conditions.php", taxId: "25188591", hqOverride: null, adapter: iceunaAdapter },
  { id: "charmyfood", name: "冰菓蹦(翔美雪花冰)", industry: "dessert", franchiseUrl: "https://www.charmyfood.com.tw/page.php?id=962", taxId: "22700858", hqOverride: null, adapter: charmyfoodAdapter, feeHint: "notMentioned" },
  { id: "dongcheng-men", name: "冬城門", industry: "dessert", franchiseUrl: "https://dongcheng-men.com/", taxId: null, hqOverride: null, adapter: dongchengMenAdapter },
  { id: "sweetydot", name: "甜心一點DIY烘焙坊", industry: "dessert", franchiseUrl: "https://www.sweetydot.com/%E5%8A%A0%E7%9B%9F%E5%B0%88%E5%8D%80/", taxId: null, hqOverride: null, adapter: sweetydotAdapter },
  { id: "mi-zhuan", name: "米撰雞腿壩王", industry: "bento", franchiseUrl: "https://www.mi-zhuan.com/edcontent.php?lang=tw&tb=4", taxId: null, hqOverride: null, adapter: miZhuanAdapter },
  { id: "choucook", name: "周師傅燒肉飯", industry: "bento", franchiseUrl: "https://choucook.com/elementor-29816/", taxId: null, hqOverride: null, adapter: choucookAdapter },
  { id: "twjdg", name: "戰鬥雞", industry: "bento", franchiseUrl: "https://www.twjdg.com/join.php", taxId: null, hqOverride: null, adapter: twjdgAdapter },
  { id: "chuan-niu", name: "川牛木石亭", industry: "bento", franchiseUrl: "https://www.chuan-niu.com/paper/other_page.php?id=14895", taxId: null, hqOverride: null, adapter: chuanNiuAdapter },
  { id: "justtea", name: "茶自點", industry: "bento", franchiseUrl: "https://www.justtea.com.tw/franchise", taxId: "53862189", hqOverride: null, adapter: justteaAdapter, feeHint: "notMentioned" },
  { id: "nantaiwan", name: "南台灣土魠魚羹", industry: "bento", franchiseUrl: "https://nantaiwan.com.tw/join/", taxId: "16366980", hqOverride: null, adapter: nantaiwanAdapter },
  { id: "gloryspa", name: "葛洛莉SPA", industry: "beauty", franchiseUrl: "https://www.gloryspa.com.tw/pages/join", taxId: "27475958", hqOverride: null, adapter: gloryspaAdapter, feeHint: "notMentioned" },
  { id: "seefa", name: "只想洗髮 See Fa", industry: "beauty", franchiseUrl: "https://www.seefa.com.tw/franchise/", taxId: null, hqOverride: null, adapter: seefaAdapter },
  { id: "justcuts", name: "Just Cuts", industry: "beauty", franchiseUrl: "https://franchising.justcuts.tw/", taxId: null, hqOverride: null, adapter: justcutsAdapter },
  { id: "kxpilates", name: "KX Pilates", industry: "fitness", franchiseUrl: "https://kxpilates.com.tw/contact.html", taxId: null, hqOverride: null, adapter: kxpilatesAdapter },
  { id: "hjl", name: "韓金量韓式炸雞", industry: "fastFood", franchiseUrl: "https://www.hjl.com.tw/paper/contact_index.php?title_id=18457", taxId: null, hqOverride: null, adapter: hjlAdapter },
  { id: "pizzarock", name: "Pizza Rock 搖滾披薩", industry: "fastFood", franchiseUrl: "https://www.pizzarock.com.tw/pizza-rock-franchise.html", taxId: null, hqOverride: null, adapter: pizzarockAdapter },
  { id: "chiu-hsiang", name: "雞大爺(久香食品)", industry: "fried", franchiseUrl: "https://www.chiu-hsiang.com.tw/", taxId: "25027723", hqOverride: null, adapter: chiuHsiangAdapter, feeHint: "notMentioned" },
];
