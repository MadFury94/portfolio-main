import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useContent } from '../../content/ContentProvider';

const labels = {
  'note': 'Engineering note',
  'in-progress': 'Work in progress',
  'completed': 'Completed project',
};

const dateLabel = (date) =>
  new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

function NoteCard({ post, project }) {
  return (
    <article className="note-card">
      <div className="note-meta">
        <span className={'note-status ' + post.status}>{labels[post.status]}</span>
        <time dateTime={post.date}>{dateLabel(post.date)}</time>
      </div>
      {project && (
        <Link className="note-project" to={'/projects/' + project.id}>
          {project.title}
        </Link>
      )}
      <h2 className="dark:text-white">
        <Link to={'/journal/' + post.id}>{post.title}</Link>
      </h2>
      <p>{post.summary}</p>
      <Link className="dark:text-gray" to={'/journal/' + post.id}>
        Read the article →
      </Link>
    </article>
  );
}

export function Journal() {
  const { posts = [], projects = [] } = useContent();
  const [params, setParams] = useSearchParams();
  const projectId = params.get('project') || '';
  const status = params.get('status') || '';
  const project = projects.find(p => p.id === projectId);
  const shown = posts
    .filter(p => (!projectId || p.projectId === projectId) && (!status || p.status === status))
    .sort((a, b) => b.date.localeCompare(a.date));
  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  return (
    <div className="journal-page dark:text-white">
      <div className="mb-6">
        <p className="text-[11px] tracking-widest text-secondary dark:text-gray uppercase mb-2">
          The Project Journal
        </p>
        <h1 className="text-[48px] font-[700] leading-[64px] dark:text-white">
          Notes from the workbench.
        </h1>
        <p className="text-para dark:text-gray mt-4 text-[15px] leading-relaxed">
          Projects I've worked on, things I'm building, and the decisions and lessons in between.
        </p>
      </div>

      <div className="journal-filters">
        <div role="group" aria-label="Filter by type">
          {[['', 'All'], ['in-progress', 'In progress'], ['completed', 'Completed'], ['note', 'Notes']].map(
            ([value, label]) => (
              <button key={value} onClick={() => update('status', value)} aria-pressed={status === value}>
                {label}
              </button>
            )
          )}
        </div>
        <label>
          Project
          <select value={projectId} onChange={e => update('project', e.target.value)}>
            <option value="">All projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </label>
      </div>

      {project && (
        <p className="journal-selection dark:text-gray">
          Updates for <strong>{project.title}</strong> ·{' '}
          <Link to={'/projects/' + project.id}>View project ↗</Link>
        </p>
      )}

      {shown.length ? (
        <div className="notes-grid">
          {shown.map(p => (
            <NoteCard key={p.id} post={p} project={projects.find(x => x.id === p.projectId)} />
          ))}
        </div>
      ) : (
        <div className="journal-empty dark:text-gray">
          <h2 className="dark:text-white">More from the workbench soon.</h2>
          <p>No articles match this selection yet.</p>
          <button onClick={() => setParams({})}>View all →</button>
        </div>
      )}
    </div>
  );
}

export function JournalArticle() {
  const { id } = useParams();
  const { posts = [], projects = [], about } = useContent();
  const post = posts.find(p => p.id === id);

  if (!post) return (
    <div className="journal-page dark:text-white">
      <h1>This article isn't available.</h1>
      <Link className="dark:text-gray" to="/journal">← Back to journal</Link>
    </div>
  );

  const project = projects.find(p => p.id === post.projectId);

  return (
    <div className="journal-page dark:text-white">
      <header className="article-heading">
        <Link className="dark:text-gray" to={project ? '/journal?project=' + encodeURIComponent(project.id) : '/journal'}>
          ← Project journal
        </Link>
        <div className="note-meta mt-4">
          <span className={'note-status ' + post.status}>{labels[post.status]}</span>
          <time dateTime={post.date}>{dateLabel(post.date)}</time>
        </div>
        <h1 className="dark:text-white">{post.title}</h1>
        <p>{post.summary}</p>
        <div className="article-author">
          By {about?.name}
          {project && <Link to={'/projects/' + project.id}>{project.title} ↗</Link>}
        </div>
      </header>

      {post.coverUrl && (
        <figure className="article-cover">
          <img src={post.coverUrl} alt={post.title} loading="lazy" />
          {project?.imageCaption && <figcaption>{project.imageCaption}</figcaption>}
        </figure>
      )}

      <div className="article-body dark:text-gray">
        <ReactMarkdown
          skipHtml
          components={{
            a: ({ node, ...props }) => <a {...props} rel="noopener noreferrer" />,
            img: ({ node, ...props }) => <img {...props} loading="lazy" />,
          }}
        >
          {post.body}
        </ReactMarkdown>
      </div>

      <footer className="article-end">
        <Link to="/journal">← More from the journal</Link>
        {project && <Link to={'/projects/' + project.id}>Explore {project.title} ↗</Link>}
      </footer>
    </div>
  );
}
