import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Users, MessageCircle, Star } from 'lucide-react';
import Header from '@/components/layout/header';

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="relative w-full pt-20 pb-20 text-center md:pt-32 md:pb-40 bg-card">
          <div className="absolute inset-0">
            <Image
              src="https://picsum.photos/seed/hero/1920/1080"
              alt="Community members helping each other"
              fill
              className="object-cover opacity-20"
              priority
              data-ai-hint="community help"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          </div>
          <div className="container relative">
            <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
              Lend a Hand, Bridge a Gap.
            </h1>
            <p className="mx-auto my-6 max-w-[700px] text-foreground/80 md:text-xl">
              Bridging Hands is a trust-first community platform connecting
              people who need help with those who can provide it.
            </p>
            <div className="flex justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/dashboard?create=true">Find Help</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/dashboard">Offer Help</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                  How It Works
                </div>
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">
                  A Simple Path to Community Support
                </h2>
                <p className="max-w-[900px] text-foreground/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Getting or giving help is just a few clicks away. Our
                  streamlined process ensures you connect quickly and safely.
                </p>
              </div>
            </div>
            <div className="mx-auto mt-12 grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none">
              <div className="grid gap-1 text-center">
                <div className="mb-4 flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <span className="text-3xl font-bold">1</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold">Post a Request</h3>
                <p className="text-sm text-foreground/80">
                  Detail your need—from running errands to tech support—and post
                  it for the community to see.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="mb-4 flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <span className="text-3xl font-bold">2</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold">Connect Securely</h3>
                <p className="text-sm text-foreground/80">
                  Browse responses from trusted neighbors. Accept an offer to
                  open a private, secure chat.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="mb-4 flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <span className="text-3xl font-bold">3</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold">Help & Get Rated</h3>
                <p className="text-sm text-foreground/80">
                  Once the task is done, both parties confirm completion and can
                  rate their experience to build community trust.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full bg-muted py-12 md:py-24 lg:py-32">
          <div className="container grid items-center gap-6 px-4 md:px-6 lg:grid-cols-2 lg:gap-10">
            <div className="space-y-4">
              <div className="inline-block rounded-lg bg-background px-3 py-1 text-sm">
                Core Features
              </div>
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">
                Built for a Stronger Community
              </h2>
              <p className="max-w-[600px] text-foreground/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Our features are designed with trust, simplicity, and security
                at their core.
              </p>
              <ul className="grid gap-4">
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="mt-1 h-5 w-5 text-accent-foreground" />
                  <div>
                    <h4 className="font-semibold">Diverse Categories</h4>
                    <p className="text-sm text-foreground/80">
                      Find help for anything from tech support to emotional
                      support.
                    </p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <Users className="mt-1 h-5 w-5 text-accent-foreground" />
                  <div>
                    <h4 className="font-semibold">Verified Users</h4>
                    <p className="text-sm text-foreground/80">
                      Simple email and phone verification to build a foundation
                      of trust.
                    </p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <MessageCircle className="mt-1 h-5 w-5 text-accent-foreground" />
                  <div>
                    <h4 className="font-semibold">Private Chat</h4>
                    <p className="text-sm text-foreground/80">
                      Communicate safely one-on-one after a request is accepted.
                    </p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <Star className="mt-1 h-5 w-5 text-accent-foreground" />
                  <div>
                    <h4 className="font-semibold">Reputation System</h4>
                    <p className="text-sm text-foreground/80">
                      Ratings and reviews help build a trustworthy and reliable
                      community.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="https://picsum.photos/seed/features/600/600"
                width={600}
                height={600}
                alt="Feature illustration"
                className="rounded-xl object-cover"
                data-ai-hint="diverse community"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="flex w-full shrink-0 flex-col items-center gap-2 border-t px-4 py-6 sm:flex-row md:px-6">
        <p className="text-xs text-foreground/70">
          &copy; 2024 Bridging Hands. All rights reserved.
        </p>
        <nav className="flex gap-4 sm:ml-auto sm:gap-6">
          <Link
            className="text-xs underline-offset-4 hover:underline"
            href="#"
          >
            Terms of Service
          </Link>
          <Link
            className="text-xs underline-offset-4 hover:underline"
            href="#"
          >
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
