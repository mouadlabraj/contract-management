import { useMemo, useState } from 'react';
import mount, { csrfToken } from './shared/mount';
import { useI18n } from './shared/i18n';
import AppShell from './shared/AppShell';
import { Alerts, Field, PageHead } from './shared/ui';

const STATUSES = ['A_FAIRE', 'EN_COURS', 'TERMINEE'];

function dateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function TaskPlanner() {
    const { t, lang, fmtDate } = useI18n();
    const tasks = window.taches || [];
    const members = window.membresTaches || [];
    const contracts = window.contratsTaches || [];
    const [month, setMonth] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [selectedDay, setSelectedDay] = useState(null);
    const token = csrfToken();

    const cells = useMemo(() => {
        const first = new Date(month.getFullYear(), month.getMonth(), 1);
        const mondayOffset = (first.getDay() + 6) % 7;
        const start = new Date(first.getFullYear(), first.getMonth(), 1 - mondayOffset);
        return Array.from({ length: 42 }, (_, i) => {
            const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
            return { date, key: dateKey(date), inMonth: date.getMonth() === month.getMonth() };
        });
    }, [month]);

    const visibleTasks = selectedDay ? tasks.filter((task) => task.date_echeance === selectedDay) : tasks;
    const weekdays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(2024, 0, 1 + i);
        return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short' }).format(date);
    });
    const monthLabel = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' }).format(month);

    return (
        <AppShell active="tasks" crumb={t('nav.tasks')}>
            <PageHead title={t('tasks.title')} sub={t('tasks.sub')} />
            <Alerts success={window.messageTaches} errors={window.erreursTaches || []} />

            <section className="card">
                <header className="card-head">
                    <h2>{t('tasks.calendar')}</h2>
                    <div className="calendar-nav">
                        <button className="btn btn-ghost" type="button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label={t('tasks.previous')}>‹</button>
                        <strong>{monthLabel}</strong>
                        <button className="btn btn-ghost" type="button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label={t('tasks.next')}>›</button>
                    </div>
                </header>
                <div className="task-calendar" role="grid" aria-label={t('tasks.calendar')}>
                    {weekdays.map((day) => <div key={day} className="calendar-weekday">{day}</div>)}
                    {cells.map(({ date, key, inMonth }) => {
                        const dayTasks = tasks.filter((task) => task.date_echeance === key);
                        return (
                            <button key={key} type="button" role="gridcell" className={`calendar-day${inMonth ? '' : ' outside'}${selectedDay === key ? ' selected' : ''}`} onClick={() => setSelectedDay(selectedDay === key ? null : key)} aria-pressed={selectedDay === key}>
                                <span>{date.getDate()}</span>
                                {dayTasks.length > 0 && <b>{dayTasks.length}</b>}
                                {dayTasks.slice(0, 2).map((task) => <small key={task.id_tache}>{task.titre}</small>)}
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="card">
                <h2>{t('tasks.add')}</h2>
                <form method="POST" action="/taches" className="form-grid">
                    <input type="hidden" name="_token" value={token} />
                    <Field id="task-title" label={t('tasks.taskTitle')}>
                        <input id="task-title" name="titre" maxLength="160" required />
                    </Field>
                    <Field id="task-due" label={t('tasks.due')}>
                        <input id="task-due" name="date_echeance" type="date" required />
                    </Field>
                    <Field id="task-priority" label={t('tasks.priority')}>
                        <select id="task-priority" name="priorite" defaultValue="MOYENNE">
                            <option value="BASSE">{t('tasks.low')}</option>
                            <option value="MOYENNE">{t('tasks.medium')}</option>
                            <option value="HAUTE">{t('tasks.high')}</option>
                        </select>
                    </Field>
                    <Field id="task-assignee" label={t('tasks.assignee')}>
                        <select id="task-assignee" name="id_assigne">
                            <option value="">{t('tasks.self')}</option>
                            {members.map((member) => <option key={member.id_utilisateur} value={member.id_utilisateur}>{member.prenom} {member.nom}</option>)}
                        </select>
                    </Field>
                    <Field id="task-contract" label={t('tasks.contract')}>
                        <select id="task-contract" name="id_contrat" defaultValue="">
                            <option value="">{t('tasks.noContract')}</option>
                            {contracts.map((contract) => <option key={contract.id_contrat} value={contract.id_contrat}>{contract.reference} — {contract.titre}</option>)}
                        </select>
                    </Field>
                    <Field id="task-description" label={t('tasks.description')} wide>
                        <textarea id="task-description" name="description" rows="3" maxLength="3000" />
                    </Field>
                    <div className="form-actions field-wide"><button className="btn btn-primary" type="submit">{t('tasks.save')}</button></div>
                </form>
            </section>

            <section className="card">
                <header className="card-head">
                    <h2>{selectedDay ? `${t('tasks.list')} — ${fmtDate(selectedDay)}` : t('tasks.list')}</h2>
                    {selectedDay && <button type="button" className="btn btn-ghost" onClick={() => setSelectedDay(null)}>{t('tasks.clearDate')}</button>}
                </header>
                {visibleTasks.length === 0 ? <p className="empty">{tasks.length ? t('tasks.empty') : t('tasks.noTasks')}</p> : (
                    <div className="task-list">
                        {visibleTasks.map((task) => (
                            <article className={`task-item priority-${task.priorite.toLowerCase()}`} key={task.id_tache}>
                                <div className="task-copy">
                                    <h3>{task.titre}</h3>
                                    {task.description && <p>{task.description}</p>}
                                    <div className="task-meta">
                                        <span>{fmtDate(task.date_echeance)}</span>
                                        <span>{t(`tasks.${task.priorite === 'HAUTE' ? 'high' : task.priorite === 'BASSE' ? 'low' : 'medium'}`)}</span>
                                        {task.assigne_nom && <span>{task.assigne_prenom} {task.assigne_nom}</span>}
                                        {task.contrat_reference && <span>{task.contrat_reference}</span>}
                                    </div>
                                </div>
                                <form method="POST" action={`/taches/${task.id_tache}/statut`} className="task-status-form">
                                    <input type="hidden" name="_token" value={token} />
                                    <input type="hidden" name="_method" value="PATCH" />
                                    <label>
                                        <span className="sr-only">{t('tasks.status')}</span>
                                        <select name="statut" defaultValue={task.statut}>
                                            {STATUSES.map((status) => <option key={status} value={status}>{t(`tasks.${status === 'A_FAIRE' ? 'todo' : status === 'EN_COURS' ? 'inProgress' : 'done'}`)}</option>)}
                                        </select>
                                    </label>
                                    <button className="btn btn-ghost" type="submit">{t('tasks.update')}</button>
                                </form>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </AppShell>
    );
}

mount('tasks-app', TaskPlanner);
