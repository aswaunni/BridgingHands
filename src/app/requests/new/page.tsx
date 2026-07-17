'use client';
import Header from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreateRequestForm } from '@/components/requests/create-request-form';

export default function NewRequestPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="mx-auto max-w-2xl">
            <Card className="relative">
              <CardHeader>
                <CardTitle className="font-headline text-3xl font-bold tracking-tight">
                  Create a New Request
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CreateRequestForm />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
