# FlowBoard

![FlowBoard Screenshot](https://placehold.co/1200x600?text=FlowBoard+App+Screenshot)

A modern, Kanban-style project management tool designed for agile teams and individuals. Built with a cutting-edge tech stack, FlowBoard offers a seamless and intuitive experience for managing projects and tasks.

---

## ✨ Features

-   **Intuitive Kanban Board**: Organize tasks with a drag-and-drop interface across customizable columns.
-   **Project Management**: Create and manage multiple projects, each with its own dedicated board.
-   **Detailed Task Modals**: Add descriptions, priorities, due dates, comments, and view activity history for each task.
-   **AI-Powered Assistant**: Automatically generate concise task descriptions from titles using generative AI.
-   **Insightful Analytics**: Visualize your progress with charts for task distribution, priority breakdown, and completion rates.
-   **User Authentication**: Secure user registration and login system.
-   **Customizable Theme**: Switch between light and dark modes to suit your preference.
-   **Responsive Design**: A fully responsive interface that works beautifully on desktop and mobile devices.
-   **UX Enhancements**: Loading skeletons, toast notifications, and smooth transitions for a polished user experience.

## 🚀 Tech Stack

-   **Framework**: [Next.js](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
-   **State Management**: [Zustand](https://github.com/pmndrs/zustand)
-   **Drag & Drop**: [@hello-pangea/dnd](https://github.com/hello-pangea/dnd)
-   **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit)
-   **Charts**: [Recharts](https://recharts.org/)
-   **Backend & Auth**: [Firebase](https://firebase.google.com/) (coming soon!)

## 🏁 Getting Started

Follow these instructions to get a local copy up and running for development and testing purposes.

### Prerequisites

-   Node.js (v18 or later recommended)
-   `npm`, `yarn`, or `pnpm`

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/nallyhoo/Next-FlowBoard.git
    cd Next-FlowBoard
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of your project and add the necessary environment variables. You can use the `.env.example` file as a template.
    ```sh
    cp .env.example .env
    ```
    You will need to add your Google AI (Gemini) API key to enable the AI features.

    ```env
    # Google AI (Gemini) API Key for Genkit
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```

### Running the Application

-   **Development Mode:**
    Run the development server with hot-reloading.
    ```sh
    npm run dev
    ```
    Open [http://localhost:9002](http://localhost:9002) to view it in the browser.

-   **Production Build:**
    To create a production-ready build:
    ```sh
    npm run build
    ```
    And to run it:
    ```sh
    npm run start
    ```

## 📂 Project Structure

The core application logic resides in the `src` directory.

-   `src/app/`: Main application routes using the Next.js App Router.
-   `src/components/`: Reusable React components, including UI elements from ShadCN and custom components.
-   `src/hooks/`: Custom React hooks for managing state and side effects (e.g., `useAuth`, `useBoardStore`).
-   `src/lib/`: Utility functions, type definitions, and initial data.
-   `src/ai/`: Contains the Genkit flows for AI-powered features.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/nallyhoo/Next-FlowBoard/issues).

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ in Firebase Studio.