import { Container } from "@/components/ui/Container";

export default function Loading() {
  return (
    <div className="bg-bg py-20 sm:py-28">
      <Container>
        <div className="space-y-6 animate-pulse">
          <div className="h-3 w-40 bg-surface" />
          <div className="h-12 w-3/4 bg-surface" />
          <div className="h-5 w-1/2 bg-surface" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <div className="aspect-[4/3] bg-surface" />
            <div className="aspect-[4/3] bg-surface" />
          </div>
        </div>
      </Container>
    </div>
  );
}
