import { Suspense } from "react";
import { Loading } from "@/components/dashboard/ui";
import { ShopShell } from "@/components/shop/shell";
import { FarmView } from "./farm-view";

async function Farm({ params }: Pick<PageProps<"/farmers/[id]">, "params">) {
  const { id } = await params;
  return <FarmView id={id} />;
}

export default function Page({ params }: PageProps<"/farmers/[id]">) {
  return (
    <ShopShell search="/farmers">
      <Suspense fallback={<Loading />}>
        <Farm params={params} />
      </Suspense>
    </ShopShell>
  );
}
