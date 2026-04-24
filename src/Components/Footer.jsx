import { HeartPulse, Shield } from 'lucide-react';


export default function Footer() {
  return (
    <footer className="footer footer-center p-6 bg-base-100 text-base-content border-t border-base-200 mt-auto">
      <div className="flex flex-col md:flex-row w-full max-w-7xl justify-between items-center gap-4">
        <aside className="flex items-center gap-2">
          <Shield className="text-primary w-6 h-6" />
          <p className="font-semibold">
            Finance Dashboard <br className="hidden" />
            <span className="font-normal text-sm opacity-75">© {new Date().getFullYear()} - All rights reserved.</span>
          </p>
        </aside>

        <nav className="flex gap-6 text-sm">
          <a className="link link-hover hover:text-primary transition-colors">Privacy Policy</a>
          <a className="link link-hover hover:text-primary transition-colors">Terms of Service</a>
          <a className="link link-hover hover:text-primary transition-colors">Help Center</a>
        </nav>

        <nav className="flex gap-4">
          <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-base-200 hover:bg-primary hover:text-primary-content transition-all hover:-translate-y-1">
            <HeartPulse className="w-5 h-5" />
            <span className="sr-only">Twitter</span>
          </a>
          <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-base-200 hover:bg-primary hover:text-primary-content transition-all hover:-translate-y-1">
            <HeartPulse className="w-5 h-5" />
            <span className="sr-only">GitHub</span>
          </a>
          <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-base-200 hover:bg-primary hover:text-primary-content transition-all hover:-translate-y-1">
            <HeartPulse className="w-5 h-5" />
            <span className="sr-only">LinkedIn</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
