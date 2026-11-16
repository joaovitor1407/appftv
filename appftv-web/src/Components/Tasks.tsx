import { ChevronRight as ChevronRightIcon } from "lucide-react";

interface Task {
  id: number | string;
  title: string;
  isCompleted: boolean;
}

interface TasksProps {
  tasks: Task[];
  onTaskClick: (taskId: number | string) => void;
}

function Tasks(props: TasksProps) {
  return (
    <ul className="space-y-4 p-6 bg-slate-200 rounded-md shadow">
      {props.tasks.map((task) => (
        <li key={task.id} className="flex gap-2">
          <button
            onClick={() => props.onTaskClick(task.id)}
            className={`bg-slate-400 text-left w-full text-white p-2 rounded-md ${task.isCompleted && "line-through"}`}
          >
            {task.title}
          </button>
          <button className="bg-slate-400 p-2 rounded-md text-white">
            <ChevronRightIcon />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default Tasks;
