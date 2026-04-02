import React from 'react';
import { QuestionMarkCircleIconSolid as QuestionMarkCircleIcon } from '../../icons';

const HelpTooltip = ({ text }: { text: string }) => (
    <div className="relative group flex items-center">
        <QuestionMarkCircleIcon className="h-4 w-4 ml-1 text-gray-400 cursor-help" />
        <div className="absolute bottom-full mb-2 w-60 p-2 text-xs text-white bg-gray-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
            {text}
        </div>
    </div>
);

export default HelpTooltip;