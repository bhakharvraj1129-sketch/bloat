import { Glide } from "@/components/glide";

// Each signed-in screen glides in. The tab bar lives in the persistent layout.
export default function Template({ children }: { children: React.ReactNode }) {
  return <Glide>{children}</Glide>;
}
