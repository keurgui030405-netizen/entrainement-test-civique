import { useState } from 'react';
import { Card } from '../ui/Card';
import { ArrowLeft, Moon, Sun, Type, Globe, Database, RotateCcw, ChevronRight, type LucideIcon } from 'lucide-react';
import * as Switch from '@radix-ui/react-switch';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen = ({ onBack }: SettingsScreenProps) => {
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState('medium');
  const [language, setLanguage] = useState('fr');

  type SettingItem = {
    icon: LucideIcon;
    label: string;
    type: 'switch' | 'select' | 'info' | 'button';
    value?: boolean | string;
    onChange?: (value: boolean) => void;
    options?: string[];
    destructive?: boolean;
  };

  const settingsSections: Array<{ title: string; items: SettingItem[] }> = [
    {
      title: 'Apparence',
      items: [
        {
          icon: darkMode ? Moon : Sun,
          label: 'Mode sombre',
          type: 'switch',
          value: darkMode,
          onChange: setDarkMode,
        },
        {
          icon: Type,
          label: 'Taille du texte',
          type: 'select',
          value: fontSize,
          options: ['Petit', 'Moyen', 'Grand'],
        },
      ],
    },
    {
      title: 'Langue',
      items: [
        {
          icon: Globe,
          label: 'Langue de l\'application',
          type: 'select',
          value: language,
          options: ['Français', 'English', 'العربية'],
        },
      ],
    },
    {
      title: 'Données',
      items: [
        {
          icon: Database,
          label: 'Stockage hors ligne',
          type: 'info',
          value: '12.4 Mo utilisés',
        },
        {
          icon: RotateCcw,
          label: 'Réinitialiser la progression',
          type: 'button',
          destructive: true,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-6 md:pl-64">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-secondary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="mb-2">Réglages</h1>
            <p className="text-muted-foreground">Personnalisez votre expérience</p>
          </div>
        </div>

        <div className="space-y-6">
          {settingsSections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-3 px-2">{section.title}</h3>
              <Card padding="none">
                {section.items.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`p-4 flex items-center justify-between ${
                        index !== section.items.length - 1 ? 'border-b border-border' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <div>{item.label}</div>
                          {item.type === 'info' && (
                            <div className="text-sm text-muted-foreground">{item.value}</div>
                          )}
                        </div>
                      </div>

                      {item.type === 'switch' && (
                        <Switch.Root
                          checked={item.value as boolean}
                          onCheckedChange={item.onChange}
                          className="w-11 h-6 bg-switch-background rounded-full relative data-[state=checked]:bg-primary transition-colors"
                        >
                          <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-sm transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
                        </Switch.Root>
                      )}

                      {item.type === 'select' && (
                        <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                          <span className="text-sm">
                            {item.options?.[0] || item.value}
                          </span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}

                      {item.type === 'button' && (
                        <button
                          className={`text-sm ${
                            item.destructive ? 'text-destructive' : 'text-primary'
                          }`}
                        >
                          {item.destructive ? 'Réinitialiser' : 'Modifier'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </Card>
            </div>
          ))}

          <Card padding="lg" className="bg-accent">
            <h4 className="mb-2">À propos</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Version</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Licence</span>
                <span>Open Source (MIT)</span>
              </div>
              <div className="flex justify-between">
                <span>Base de données</span>
                <span>Dernière mise à jour: 13/05/2026</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
