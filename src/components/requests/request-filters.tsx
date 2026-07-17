'use client';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useState } from 'react';
import { Input } from '../ui/input';

export function RequestFilters() {
  const [distance, setDistance] = useState([10]);

  return (
    <div className="rounded-lg border bg-card p-4 text-card-foreground">
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="grid gap-2">
          <Label htmlFor="category">Category</Label>
          <Select>
            <SelectTrigger id="category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="errands">Errands</SelectItem>
              <SelectItem value="tech">Tech Support</SelectItem>
              <SelectItem value="support">Emotional Support</SelectItem>
              <SelectItem value="gardening">Gardening</SelectItem>
              <SelectItem value="moving">Moving</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" placeholder="Enter postal code or city" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="distance">Distance ({distance[0]} km)</Label>
          <Slider
            id="distance"
            min={1}
            max={50}
            step={1}
            value={distance}
            onValueChange={setDistance}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sort">Sort by</Label>
          <Select defaultValue="newest">
            <SelectTrigger id="sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="date">Date Needed</SelectItem>
              <SelectItem value="distance">Closest</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
