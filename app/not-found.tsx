import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { theme } from "@/theme";
import { ROUTES } from "./_components/links";

const { notFound } = theme.copy;

export const metadata: Metadata = { title: notFound.pageTitle };

export default function NotFound() {
  return (
    <main className="flex justify-center px-4 py-16">
      <Card ribbon={notFound.title} className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-4 pt-8 text-center">
          <Icon src={theme.assets.logo} alt="" width={96} />
          <p className="type-body">{notFound.body}</p>
          <Link href={ROUTES.map} className={buttonClass()}>
            {notFound.action}
          </Link>
        </div>
      </Card>
    </main>
  );
}
