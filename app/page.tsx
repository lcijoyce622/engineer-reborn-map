import { loadBrands } from "@/lib/data/loadBrands";

export default function HomePage() {
  // 打包時讀一次品牌資料:資料檔不見或格式不對會讓打包失敗
  loadBrands();
  return (
    <main>
      <h1>軟體工程師失業轉生地圖</h1>
      <p>轉生準備中</p>
    </main>
  );
}
