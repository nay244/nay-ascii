import { Shell } from "@/components/Shell";
import { SITE_META } from "@/lib/meta";

export const metadata = SITE_META;

export default function MainLayout({ children }: LayoutProps<"/">) {
  return <Shell>{children}</Shell>;
}
