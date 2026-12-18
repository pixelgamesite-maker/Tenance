import { redirect } from "next/navigation";

export default function Home() {
  // The landlord workspace is the product's front door for now.
  redirect("/dashboard");
}
