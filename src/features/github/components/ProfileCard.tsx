import type { GitHubUser } from "../types/github.types";
import { Users, BookOpen, MapPin, Link2, Building2, ExternalLink } from "lucide-react";

interface Props { user: GitHubUser }

export function ProfileCard({ user }: Props) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="h-20 w-20 rounded-full border-2 border-primary-200 dark:border-primary-800 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {user.name ?? user.login}
              </h2>
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
              >
                @{user.login} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
          {user.bio && (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{user.bio}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
            {user.company && (
              <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{user.company}</span>
            )}
            {user.location && (
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{user.location}</span>
            )}
            {user.blog && (
              <a href={user.blog.startsWith("http") ? user.blog : `https://${user.blog}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary-600">
                <Link2 className="h-3.5 w-3.5" />{user.blog}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-gray-100 dark:border-gray-700">
        {[
          { icon: BookOpen, label: "Repos", value: user.public_repos },
          { icon: Users, label: "Followers", value: user.followers },
          { icon: Users, label: "Following", value: user.following },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value.toLocaleString()}</div>
            <div className="text-xs text-gray-400 mt-0.5 flex items-center justify-center gap-1">
              <Icon className="h-3 w-3" />{label}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-gray-400 text-center">
        Joined {new Date(user.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long" })}
      </p>
    </div>
  );
}
