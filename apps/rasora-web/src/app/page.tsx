import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center justify-between border-b px-8">
        <span className="text-lg font-bold tracking-tight">RASora</span>
        <div className="flex items-center gap-3">
          <Button variant="ghost" render={<Link href="/projects" />}>
            Workspace
          </Button>
          <Button render={<Link href="/login" />}>Đăng nhập</Button>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Nền tảng thiết kế kỹ thuật 2D/3D cho hệ thống RAS
        </h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Tính toán hạ tầng, lựa chọn thiết bị, bố trí không gian và dự toán vật
          tư cho hệ thống nuôi trồng thủy sản tuần hoàn.
        </p>
        <div className="mt-8 flex gap-4">
          <Button size="lg" render={<Link href="/login" />}>
            Bắt đầu ngay
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={<Link href="/projects" />}
          >
            Xem dự án của tôi
          </Button>
        </div>
      </main>
    </div>
  );
}
