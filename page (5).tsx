import { redirect } from "next/navigation";

export default function Home() {
  // Ana sayfa dogrudan panele yonlendirir; middleware giris kontrolu yapar
  redirect("/panel");
}
