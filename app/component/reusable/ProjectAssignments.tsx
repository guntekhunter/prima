import { UserRound, PencilRuler } from "lucide-react";

export type TeamMember = {
  id: string;
  name: string;
  role: string;
};

type Props = {
  surveyors: TeamMember[];
  designers: TeamMember[];
  surveyorId: string;
  designerId: string;
  onSurveyorChange: (id: string) => void;
  onDesignerChange: (id: string) => void;
};

function AssignmentField({
  label,
  description,
  icon,
  members,
  value,
  onChange,
}: {
  label: string;
  description: string;
  icon: React.ReactNode;
  members: TeamMember[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
        <span className="text-zinc-400">{icon}</span>
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-800 outline-none focus:border-violet-400"
      >
        <option value="">Pilih {label.toLowerCase()}</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>

      <p className="text-xs text-zinc-400">{description}</p>
    </div>
  );
}

export default function ProjectAssignments(props: Props) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <AssignmentField
        label="Surveyor"
        description="Bertanggung jawab atas foto ruangan dan kebutuhan material."
        icon={<UserRound size={17} />}
        members={props.surveyors}
        value={props.surveyorId}
        onChange={props.onSurveyorChange}
      />

      <AssignmentField
        label="Interior Designer"
        description="Bertanggung jawab atas desain dan revisi."
        icon={<PencilRuler size={17} />}
        members={props.designers}
        value={props.designerId}
        onChange={props.onDesignerChange}
      />
    </div>
  );
}
