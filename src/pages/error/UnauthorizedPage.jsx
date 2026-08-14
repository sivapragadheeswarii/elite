import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import { Lock, LogIn } from 'lucide-react';

const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mb-4">
        <Lock className="w-12 h-12" />
      </div>
      <h1 className="text-3xl font-extrabold text-white tracking-tight">401 - Authorization Required</h1>
      <p className="text-sm text-slate-400 max-w-md mt-2 mb-6">
        You must be authenticated to access this trading workspace resource.
      </p>
      <Link to="/login">
        <Button variant="primary" icon={LogIn}>
          Sign In Now
        </Button>
      </Link>
    </div>
  );
};

export default UnauthorizedPage;
