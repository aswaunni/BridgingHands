# **App Name**: Bridging Hands

## Core Features:

- User Authentication: Mock authentication for local dev (ready to integrate with external auth provider for production).
- Help Request Posting: Users can post help requests with title, description, category, date, time, and location.
- Home Feed: Display a list of active help requests, filterable by category and distance, sortable by date or proximity.
- Express Interest: Users can express interest in fulfilling help requests.
- Chat Functionality: Enable one-on-one chat between requesters and responders after acceptance.
- Task Completion & Rating: Allow users to mark tasks as complete and rate each other (1-5 stars with optional comment).
- User Profiles: Display user profiles with post history, ratings, and task completion stats.
- Persistent Storage: Requests, interests, and conversations are persisted by an external .NET backend API, accessed through Next.js API routes.

## Style Guidelines:

- Primary color: Soft sky blue (#87CEEB) to convey trust and community.
- Background color: Light, desaturated blue (#E0F2F7), offering a calm backdrop.
- Accent color: Gentle green (#90EE90) to signal availability and positive action.
- Body and headline font: 'PT Sans' for a modern and friendly user experience.
- Use clear, universally understood icons to represent help categories and actions.
- Clean and intuitive layout to facilitate easy navigation and request discovery.
- Subtle animations to confirm actions and guide the user flow without being distracting.