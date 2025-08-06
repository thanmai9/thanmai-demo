import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { togglePersona } from '../store/slices/appSlice';
import { User, GraduationCap, Briefcase, BookOpen, Check } from 'lucide-react';

const PersonaSelector: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { personas } = useSelector((state: RootState) => state.app);

  const handlePersonaToggle = (personaId: string) => {
    dispatch(togglePersona(personaId));
  };

  const getPersonaIcon = (personaId: string) => {
    switch (personaId) {
      case 'researcher':
        return BookOpen;
      case 'business':
        return Briefcase;
      case 'student':
        return GraduationCap;
      default:
        return User;
    }
  };

  const getPersonaColor = (personaId: string) => {
    switch (personaId) {
      case 'researcher':
        return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'business':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'student':
        return 'text-purple-600 bg-purple-100 border-purple-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const activePersonas = personas.filter(p => p.active);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            Reading Personas
          </h3>
          <span className="text-xs text-gray-500">
            {activePersonas.length} active
          </span>
        </div>
        <p className="text-xs text-gray-600 mt-1">
          Filter recommendations by reading perspective
        </p>
      </div>

      {/* Persona List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {personas.map((persona) => {
            const Icon = getPersonaIcon(persona.id);
            const colorClass = getPersonaColor(persona.id);
            
            return (
              <div
                key={persona.id}
                onClick={() => handlePersonaToggle(persona.id)}
                className={`
                  relative p-4 border-2 rounded-xl cursor-pointer transition-all
                  ${persona.active 
                    ? `${colorClass} shadow-sm` 
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                  }
                `}
              >
                <div className="flex items-start space-x-3">
                  <div className={`
                    w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
                    ${persona.active ? colorClass : 'bg-gray-200 text-gray-500'}
                  `}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className={`text-sm font-semibold ${
                        persona.active ? 'text-gray-900' : 'text-gray-700'
                      }`}>
                        {persona.name}
                      </h4>
                      
                      {persona.active && (
                        <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm">
                          <Check className="w-3 h-3 text-green-500" />
                        </div>
                      )}
                    </div>
                    
                    <p className={`text-xs mt-1 ${
                      persona.active ? 'text-gray-700' : 'text-gray-500'
                    }`}>
                      {persona.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Personas Summary */}
      {activePersonas.length > 0 && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <h4 className="text-xs font-medium text-gray-900 mb-2">
            Active Perspectives:
          </h4>
          <div className="flex flex-wrap gap-2">
            {activePersonas.map((persona) => (
              <span
                key={persona.id}
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPersonaColor(persona.id)}`}
              >
                {persona.name}
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-2">
            Recommendations are filtered based on these perspectives
          </p>
        </div>
      )}

      {/* Help Text */}
      <div className="p-4 border-t border-gray-200">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <h4 className="text-xs font-medium text-blue-900 mb-1">
            How Personas Work
          </h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• <strong>Researcher:</strong> Academic insights and methodology</li>
            <li>• <strong>Business:</strong> Strategy and implementation focus</li>
            <li>• <strong>Student:</strong> Learning and educational context</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PersonaSelector;