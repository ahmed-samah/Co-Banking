import React from 'react';

const EntriesTab: React.FC = () => {
  return (
    <div className="text-center py-10 text-gray-500">
      <h3 className="text-lg font-medium">Today's Entries</h3>
      <p className="mt-1">This section will display all accounting entries for the current day.</p>
    </div>
  );
};

export default EntriesTab;
