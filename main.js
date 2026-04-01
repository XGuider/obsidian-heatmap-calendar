// @ts-nocheck
/* Heatmap Calendar - Obsidian Plugin */

// Import Obsidian API first
const { Plugin, SettingTab, ItemView } = require('obsidian');

// HeatmapView
class HeatmapView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.data = new Map();
        this.selected = null;
    }

    getViewType() { return 'heatmap-calendar'; }
    getDisplayText() { return 'Heatmap Calendar'; }

    async onOpen() {
        this.contentEl.className = 'heatmap-view';
        this.injectCSS();
        await this.loadData();
        this.draw();
    }

    injectCSS() {
        if (document.getElementById('hc-css')) return;
        const style = document.createElement('style');
        style.id = 'hc-css';
        style.textContent = `
.heatmap-view { padding: 16px; height: 100%; box-sizing: border-box; overflow-y: auto; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
.hc-title { font-size: 18px; font-weight: 600; margin-bottom: 16px; }
.hc-legend { font-size: 11px; color: #57606a; display: flex; align-items: center; gap: 3px; margin-bottom: 12px; }
.hc-cell { width: 12px; height: 12px; border-radius: 2px; display: inline-block; margin: 0 1px; cursor: pointer; }
.hc-cell:hover { transform: scale(1.3); }
.hc-l0 { background: #ebedf0; } .hc-l1 { background: #9be9a8; } .hc-l2 { background: #56d364; }
.hc-l3 { background: #26a641; } .hc-l4 { background: #116329; }
.hc-grid { display: flex; gap: 3px; }
.hc-week { display: flex; flex-direction: column; gap: 3px; }
.hc-days { font-size: 10px; color: #57606a; margin-right: 4px; width: 20px; }
.hc-day { height: 12px; }
.hc-expanded { margin-top: 16px; background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 6px; overflow: hidden; }
.hc-exp-hdr { padding: 10px 14px; border-bottom: 1px solid #d0d7de; display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
.hc-exp-close { background: none; border: none; cursor: pointer; font-size: 16px; color: #57606a; }
.hc-files { list-style: none; margin: 0; padding: 0; max-height: 250px; overflow-y: auto; }
.hc-file { padding: 8px 14px; display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; }
.hc-file:hover { background: #f3f4f6; }
.hc-stats { margin-top: 16px; padding-top: 12px; border-top: 1px solid #e1e4e8; display: flex; gap: 20px; font-size: 12px; }
.hc-stat-val { font-size: 18px; font-weight: 600; color: #26a641; }
.hc-stat-lbl { color: #57606a; }
.theme-dark .hc-legend { color: #8b949e; }
.theme-dark .hc-l0 { background: #21262d; } .theme-dark .hc-l1 { background: #0e4429; }
.theme-dark .hc-l2 { background: #006d32; } .theme-dark .hc-l3 { background: #26a641; }
.theme-dark .hc-l4 { background: #39d353; }
.theme-dark .hc-expanded { background: #161b22; border-color: #30363d; }
.theme-dark .hc-exp-hdr { border-color: #30363d; } .theme-dark .hc-file:hover { background: #21262d; }
.theme-dark .hc-stats { border-color: #30363d; }
`;
        document.head.appendChild(style);
    }

    async loadData() {
        this.data.clear();
        const files = this.app.vault.getFiles();
        const now = new Date();
        const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        
        const byDate = {};
        for (const f of files) {
            const d = new Date(f.stat.mtime);
            if (d >= yearAgo) {
                const k = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
                if (!byDate[k]) byDate[k] = [];
                byDate[k].push(f);
            }
        }
        
        const cur = new Date(yearAgo);
        while (cur <= now) {
            const k = cur.getFullYear() + '-' + cur.getMonth() + '-' + cur.getDate();
            const arr = byDate[k] || [];
            this.data.set(k, { date: new Date(cur), files: arr.sort((a, b) => b.stat.mtime - a.stat.mtime) });
            cur.setDate(cur.getDate() + 1);
        }
    }

    level(n) { return n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4; }

    draw() {
        this.contentEl.innerHTML = '';
        
        const title = document.createElement('div');
        title.className = 'hc-title';
        title.textContent = '📊 Heatmap Calendar';
        this.contentEl.appendChild(title);

        const legend = document.createElement('div');
        legend.className = 'hc-legend';
        legend.innerHTML = 'Less <span class="hc-cell hc-l0"></span><span class="hc-cell hc-l1"></span><span class="hc-cell hc-l2"></span><span class="hc-cell hc-l3"></span><span class="hc-cell hc-l4"></span> More';
        this.contentEl.appendChild(legend);

        const grid = document.createElement('div');
        grid.className = 'hc-grid';
        
        const days = document.createElement('div');
        days.className = 'hc-days';
        ['', 'Mon', '', 'Wed', '', 'Fri', ''].forEach(d => {
            const dd = document.createElement('div');
            dd.className = 'hc-day';
            dd.textContent = d;
            days.appendChild(dd);
        });
        grid.appendChild(days);

        const weeks = document.createElement('div');
        weeks.style.display = 'flex';
        weeks.style.gap = '3px';

        const today = new Date();
        const start = new Date(Array.from(this.data.keys())[0] || today);
        start.setDate(start.getDate() - start.getDay());

        let week = null;
        const cur = new Date(start);
        const self = this;
        
        while (cur <= today) {
            if (cur.getDay() === 0) {
                week = document.createElement('div');
                week.className = 'hc-week';
                weeks.appendChild(week);
            }
            
            const k = cur.getFullYear() + '-' + cur.getMonth() + '-' + cur.getDate();
            const d = this.data.get(k);
            const cnt = d ? d.files.length : 0;
            
            const cell = document.createElement('div');
            cell.className = 'hc-cell hc-l' + this.level(cnt);
            cell.title = cur.toLocaleDateString() + ': ' + cnt + ' file(s)';
            cell.onclick = function() {
                if (cnt > 0) {
                    self.selected = self.selected === k ? null : k;
                    self.draw();
                }
            };
            
            week.appendChild(cell);
            cur.setDate(cur.getDate() + 1);
        }
        grid.appendChild(weeks);
        this.contentEl.appendChild(grid);

        if (this.selected) {
            const exp = this.data.get(this.selected);
            if (exp) {
                const box = document.createElement('div');
                box.className = 'hc-expanded';
                
                const hdr = document.createElement('div');
                hdr.className = 'hc-exp-hdr';
                hdr.innerHTML = '<span>' + exp.date.toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) + '</span><span>' + exp.files.length + ' files</span><button class="hc-exp-close">×</button>';
                hdr.querySelector('.hc-exp-close').onclick = function() { self.selected = null; self.draw(); };
                box.appendChild(hdr);
                
                const list = document.createElement('ul');
                list.className = 'hc-files';
                exp.files.forEach(function(f) {
                    const li = document.createElement('li');
                    li.className = 'hc-file';
                    li.innerHTML = '<span>' + (f.extension === 'md' ? '📄' : '📁') + '</span><span>' + f.name + '</span>';
                    li.onclick = function() { self.app.workspace.getLeaf(true).openFile(f); };
                    list.appendChild(li);
                });
                box.appendChild(list);
                this.contentEl.appendChild(box);
            }
        }

        let total = 0, active = 0;
        this.data.forEach(function(d) {
            total += d.files.length;
            if (d.files.length > 0) active++;
        });
        
        const stats = document.createElement('div');
        stats.className = 'hc-stats';
        stats.innerHTML = '<div><div class="hc-stat-val">' + total + '</div><div class="hc-stat-lbl">Total Files</div></div><div><div class="hc-stat-val">' + active + '</div><div class="hc-stat-lbl">Active Days</div></div><div><div class="hc-stat-val">' + (active ? (total/active).toFixed(1) : '0') + '</div><div class="hc-stat-lbl">Avg/Day</div></div>';
        this.contentEl.appendChild(stats);
    }

    async refresh() {
        await this.loadData();
        this.draw();
    }
}

// Main Plugin
class HeatmapPlugin extends Plugin {
    constructor() {
        super(...arguments);
        this.leaf = null;
        this.viewType = 'heatmap-calendar';
    }

    async onload() {
        this.registerView(this.viewType, (leaf) => {
            const view = new HeatmapView(leaf, this);
            leaf.on('close', () => {
                if (this.leaf === leaf) {
                    this.leaf = null;
                }
            });
            return view;
        });

        this.addRibbonIcon('flame', 'Open Heatmap', () => this.openView());

        this.addCommand({
            id: 'open-heatmap',
            name: 'Open Heatmap Calendar',
            callback: () => this.openView()
        });

        this.addSettingTab(new HeatmapSettingTab(this.app, this));
    }

    async openView() {
        if (this.leaf && this.app.workspace.getLeavesOfType(this.viewType).includes(this.leaf)) {
            this.app.workspace.setActiveLeaf(this.leaf);
        } else {
            this.leaf = this.app.workspace.getLeaf(true);
            await this.leaf.setViewState({ type: this.viewType });
        }
        this.app.workspace.revealLeaf(this.leaf);
    }
}

// Settings Tab
class HeatmapSettingTab extends SettingTab {
    constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display() {
        const el = this.containerEl;
        el.empty();
        el.createEl('h2', { text: 'Heatmap Calendar' });
    }
}

module.exports = HeatmapPlugin;
