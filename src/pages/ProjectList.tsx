import React, { useEffect, useState } from "react";
import { getAllProjects, deleteProject } from "../services/db";
import type { ProjectData } from "@/types/types";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const ProjectListPage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const navigate = useNavigate();

  const loadProjects = async () => {
    const list = await getAllProjects();
    setProjects(list);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this project?")) {
      await deleteProject(id);
      loadProjects();
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 pb-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">Your Projects</h1>

        <Button onClick={() => navigate("/new")}>
          + New Project
        </Button>
      </div>

      {/* Empty State */}
      {projects.length === 0 ? (
        <Card className="py-16 flex flex-col items-center justify-center border border-dashed">
          <p className="text-muted-foreground mb-4">No projects yet.</p>

          <Button variant="link" onClick={() => navigate("/new")}>
            Create your first one
          </Button>
        </Card>
      ) : (
        /* Projects Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <Card
              key={p.id}
              onClick={() => navigate(`/sync/${p.id}`)}
              className="
                p-6 cursor-pointer transition-all relative
                hover:border-primary/40 hover:shadow-lg
              "
            >
              {/* Delete icon */}
              <button
                onClick={(e) => handleDelete(p.id!, e)}
                className="
                  absolute top-3 right-3 opacity-60 
                  hover:opacity-100 transition-all text-muted-foreground 
                  hover:text-destructive
                "
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 
                    2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 
                    0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 
                    0 11-2 0V8zm5-1a1 1 0 00-1 
                    1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {/* Title */}
              <h3 className="text-xl font-bold mb-1 truncate pr-8">
                {p.songTitle}
              </h3>

              {/* Artist */}
              <p className="text-primary text-sm mb-4">{p.artist}</p>

              <Separator className="my-3" />

              {/* Footer Info */}
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">
                  Lines: {p.lyrics.length}
                </span>

                <Badge variant="secondary" className="text-xs">
                  {new Date(p.updatedAt!).toLocaleDateString()}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectListPage;
