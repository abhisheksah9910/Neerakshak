// Custom hook: sets the browser tab title. A hook is just a function that
// starts with "use" and may call other hooks (Rules of Hooks: only call hooks at
// the top level of a component or custom hook - never inside if/for/functions).
import { useEffect } from 'react';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} | NEERAKSHAK`;
  }, [title]); // dependency array: run again only when "title" changes
}
