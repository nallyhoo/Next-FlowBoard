"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ProjectModal } from "./project-modal";

export function AddProjectButton() {
  return (
    <ProjectModal>
      <Button>
        <Plus className="mr-2 h-4 w-4" />
        Add Project
      </Button>
    </ProjectModal>
  );
}
