import { useState } from 'react';
import type { ReactElement } from 'react';
import type { LcdBitmapProject } from '../../domain/project';
import type { LanguageCode } from '../../domain/localization';
import { useProjectStore } from '../../renderer/store/projectStore';

export function FsmEventCatalog({ project, editing, language }: {
  project: LcdBitmapProject;
  editing: boolean;
  language: LanguageCode;
}): ReactElement {
  const { addFsmEvent, updateFsmEvent, deleteFsmEvent } = useProjectStore();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [newName, setNewName] = useState('');
  const tr = (ru: string, en: string) => language === 'ru' ? ru : en;
  const events = project.fsm.eventOrder.flatMap(id => {
    const event = project.fsm.events[id];
    return event ? [event] : [];
  });
  const filtered = events.filter(event =>
    (event.id + ' ' + event.name + ' ' + (event.description ?? '')).toLowerCase().includes(query.toLowerCase().trim()));
  const selected = selectedId ? project.fsm.events[selectedId] : undefined;
  const transitions = selected ? Object.values(project.fsm.transitions).filter(t => t.trigger.eventId === selected.id) : [];
  const buttons = selected ? Object.values(project.controlPanel.elements).filter(e => e.type === 'button' && e.fsmEventId === selected.id) : [];
  const referenced = transitions.length > 0 || buttons.length > 0;
  return (
    <details className="reference-preview" data-testid="fsm-event-catalog">
      <summary>{tr('Редактор событий', 'Event editor')} ({events.length})</summary>
      <label>{tr('Поиск по событиям', 'Search events')}
        <input data-testid="event-catalog-search" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <label>{tr('Событие', 'Event')}
        <select data-testid="event-catalog-selection" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
          <option value="">{tr('Выберите событие', 'Select event')}</option>
          {filtered.map(e => <option key={e.id} value={e.id}>{e.name} · {e.id}</option>)}
        </select>
      </label>
      <label>{tr('Новое глобальное событие', 'New global event')}
        <input data-testid="event-catalog-new-name" disabled={!editing} value={newName} onChange={e => setNewName(e.target.value)} />
      </label>
      <button data-testid="event-catalog-create" type="button" disabled={!editing || !newName.trim()} onClick={() => {
        const before = new Set(project.fsm.eventOrder);
        addFsmEvent(newName.trim(), {scope: 'global'});
        const created = useProjectStore.getState().project?.fsm.eventOrder.find(id => !before.has(id));
        if (created) { setSelectedId(created); setQuery(''); setNewName(''); }
      }}>{tr('Создать', 'Create')}</button>
      {selected && <fieldset key={selected.id} disabled={!editing}>
        <legend>{selected.id}</legend>
        <label>{tr('Название', 'Name')}
          <input data-testid="event-catalog-name" key={selected.name} defaultValue={selected.name} readOnly={buttons.length > 0}
            onBlur={e => {
              const name = e.currentTarget.value.trim();
              if (name && name !== selected.name && !buttons.length) updateFsmEvent(selected.id, { name });
              else e.currentTarget.value = selected.name;
            }} />
        </label>
        <label>{tr('Описание', 'Description')}
          <textarea key={selected.description ?? ''} defaultValue={selected.description ?? ''}
            onBlur={e => {
              if (e.currentTarget.value !== (selected.description ?? '')) updateFsmEvent(selected.id, {description: e.currentTarget.value});
            }} />
        </label>
        <label>{tr('Область действия', 'Scope')}
          <select value={selected.scope ?? 'global'} disabled={referenced}
            onChange={e => {
              const stateId = project.fsm.stateOrder.find(id => Boolean(project.fsm.states[id]));
              if (e.target.value === 'global') updateFsmEvent(selected.id, {scope: 'global', sourceStateId: null});
              else if (stateId) updateFsmEvent(selected.id, {scope: 'state', sourceStateId: stateId});
            }}>
            <option value="global">{tr('Глобальное', 'Global')}</option>
            <option value="state" disabled={!project.fsm.stateOrder.length}>{tr('Локальное', 'State-local')}</option>
          </select>
        </label>
        {selected.scope === 'state' && <label>{tr('Исходное состояние', 'Source state')}
          <select value={selected.sourceStateId ?? ''} disabled={referenced} onChange={e => {
            if (project.fsm.states[e.target.value]) updateFsmEvent(selected.id, {scope: 'state', sourceStateId: e.target.value});
          }}>
            <option value="" disabled>{tr('Выберите состояние', 'Select state')}</option>
            {project.fsm.stateOrder.map(id => <option key={id} value={id}>{project.fsm.states[id]?.title ?? id}</option>)}
          </select>
        </label>}
        <p>{tr('Переходы', 'Transitions')}: {transitions.length}; {tr('Кнопки', 'Buttons')}: {buttons.length}</p>
        {referenced && <small>{tr('Изменение области и удаление заблокированы: событие используется.', 'Scope changes and deletion are blocked while the event is used.')}</small>}
        <button data-testid="event-catalog-delete" type="button" disabled={referenced} onClick={() => {
          if (!referenced && globalThis.confirm(tr('Удалить событие?', 'Delete event?'))) {
            deleteFsmEvent(selected.id);
            setSelectedId('');
          }
        }}>{tr('Удалить', 'Delete')}</button>
      </fieldset>}
    </details>
  );
}
