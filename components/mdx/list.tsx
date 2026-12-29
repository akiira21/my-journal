import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface ListProps {
  items: string[];
  className?: string;
}

const OrderedList: React.FC<ListProps> = ({ items, className }) => {
  return (
    <ol className="space-y-2">
      {items.map((item, index) => (
        <li
          key={item}
          className={cn(
            "prose-text flex items-center gap-2",
            className
          )}
        >
          <span className="text-brand">{index + 1}.</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
};

const UnorderedList: React.FC<ListProps> = ({ items, className }) => {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "prose-text flex items-center gap-2",
            className
          )}
        >
          <ArrowRight className="h-4 w-4 text-brand shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
};

export { OrderedList, UnorderedList };
