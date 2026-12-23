import { DominoDef, DominoRuleId, ExprNode, TrigFn } from './types';
import { DOMINO_CATALOG } from './math/trigEngine';

function trigClass(fn: TrigFn): string {
  switch (fn) {
    case 'sin':
      return 'tile-sin';
    case 'cos':
      return 'tile-cos';
    case 'tan':
      return 'tile-tan';
    case 'sec':
    case 'csc':
    case 'cot':
      return 'tile-sec';
  }
}

export interface ExprRenderOptions {
  interactive: boolean;
  selectedNodeId: string | null;
  highlightedNodeId: string | null;
  armedDomino: DominoRuleId | null;
  onNodeClick?: (nodeId: string, el: HTMLElement) => void;
  onNodeHover?: () => void;
}

/**
 * Renders an Expression AST into crisp, interactive color-coded math tiles.
 * Compound nodes (add, sub, mul, div, neg) are clickable/droppable group plates
 * while atomic trig functions (sin, cos, tan, sec, csc, cot) are individual glowing tiles.
 */
export function renderExprTree(node: ExprNode, opts: ExprRenderOptions): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'expr-node';
  wrap.dataset.nodeId = node.id;
  wrap.dataset.nodeType = node.type;

  if (opts.interactive) {
    wrap.classList.add('is-interactive');
    if (opts.selectedNodeId === node.id) wrap.classList.add('is-selected');
    if (opts.highlightedNodeId === node.id) wrap.classList.add('is-morphed');
    if (opts.armedDomino) wrap.classList.add('is-drop-ready');

    wrap.addEventListener('click', (e) => {
      e.stopPropagation();
      opts.onNodeClick?.(node.id, wrap);
    });
    wrap.addEventListener('pointerenter', (e) => {
      e.stopPropagation();
      opts.onNodeHover?.();
    });
  }

  switch (node.type) {
    case 'const': {
      wrap.classList.add('tile-atom', 'tile-const');
      wrap.textContent = node.value < 0 ? `−${Math.abs(node.value)}` : String(node.value);
      return wrap;
    }

    case 'func': {
      wrap.classList.add('tile-atom', trigClass(node.fn));
      const fnSpan = document.createElement('span');
      fnSpan.className = 'fn-name';
      fnSpan.textContent = node.fn;
      wrap.appendChild(fnSpan);

      if (node.power > 1) {
        const sup = document.createElement('sup');
        sup.className = 'fn-pow';
        sup.textContent = String(node.power);
        wrap.appendChild(sup);
      }

      const argSpan = document.createElement('span');
      argSpan.className = 'fn-arg';
      argSpan.textContent = `(${node.arg === '-x' ? '−x' : node.arg})`;
      wrap.appendChild(argSpan);
      return wrap;
    }

    case 'neg': {
      wrap.classList.add('expr-group', 'expr-neg');
      const minus = document.createElement('span');
      minus.className = 'op-badge op-minus';
      minus.textContent = '−';
      wrap.appendChild(minus);

      const needParen = node.child.type === 'add' || node.child.type === 'sub';
      if (needParen) {
        const lp = document.createElement('span');
        lp.className = 'paren';
        lp.textContent = '(';
        wrap.appendChild(lp);
      }
      wrap.appendChild(renderExprTree(node.child, opts));
      if (needParen) {
        const rp = document.createElement('span');
        rp.className = 'paren';
        rp.textContent = ')';
        wrap.appendChild(rp);
      }
      return wrap;
    }

    case 'add': {
      wrap.classList.add('expr-group', 'expr-add');
      node.terms.forEach((t, i) => {
        if (i > 0) {
          const op = document.createElement('span');
          op.className = 'op-badge';
          op.textContent = '+';
          wrap.appendChild(op);
        }
        wrap.appendChild(renderExprTree(t, opts));
      });
      return wrap;
    }

    case 'sub': {
      wrap.classList.add('expr-group', 'expr-sub');
      wrap.appendChild(renderExprTree(node.left, opts));
      const op = document.createElement('span');
      op.className = 'op-badge';
      op.textContent = '−';
      wrap.appendChild(op);

      const needParen = node.right.type === 'add' || node.right.type === 'sub';
      if (needParen) {
        const lp = document.createElement('span');
        lp.className = 'paren';
        lp.textContent = '(';
        wrap.appendChild(lp);
      }
      wrap.appendChild(renderExprTree(node.right, opts));
      if (needParen) {
        const rp = document.createElement('span');
        rp.className = 'paren';
        rp.textContent = ')';
        wrap.appendChild(rp);
      }
      return wrap;
    }

    case 'mul': {
      wrap.classList.add('expr-group', 'expr-mul');
      node.factors.forEach((f, i) => {
        if (i > 0) {
          const op = document.createElement('span');
          op.className = 'op-badge op-dot';
          op.textContent = '·';
          wrap.appendChild(op);
        }
        const needParen = f.type === 'add' || f.type === 'sub';
        if (needParen) {
          const lp = document.createElement('span');
          lp.className = 'paren';
          lp.textContent = '(';
          wrap.appendChild(lp);
        }
        wrap.appendChild(renderExprTree(f, opts));
        if (needParen) {
          const rp = document.createElement('span');
          rp.className = 'paren';
          rp.textContent = ')';
          wrap.appendChild(rp);
        }
      });
      return wrap;
    }

    case 'div': {
      wrap.classList.add('expr-group', 'expr-div');
      const numBox = document.createElement('div');
      numBox.className = 'frac-num';
      numBox.appendChild(renderExprTree(node.num, opts));

      const bar = document.createElement('div');
      bar.className = 'frac-bar';

      const denBox = document.createElement('div');
      denBox.className = 'frac-den';
      denBox.appendChild(renderExprTree(node.den, opts));

      wrap.appendChild(numBox);
      wrap.appendChild(bar);
      wrap.appendChild(denBox);
      return wrap;
    }
  }
}

export interface DominoTrayCallbacks {
  selectedDominoId: DominoRuleId | null;
  onSelectDomino: (id: DominoRuleId) => void;
  onDropDomino: (id: DominoRuleId, clientX: number, clientY: number) => void;
  onHover: () => void;
}

/**
 * Renders the glowing Trig Identity Domino tray with unified click-to-select + pointer drag-and-drop.
 */
export function renderDominoTray(
  container: HTMLElement,
  dominoIds: DominoRuleId[],
  cb: DominoTrayCallbacks
): void {
  container.innerHTML = '';

  dominoIds.forEach((ruleId, idx) => {
    const def: DominoDef = DOMINO_CATALOG[ruleId];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `domino-card cat-${def.category}`;
    if (cb.selectedDominoId === ruleId) card.classList.add('is-armed');
    card.dataset.dominoId = ruleId;
    card.setAttribute('aria-label', `${def.categoryLabel} domino ${idx + 1}`);

    card.innerHTML = `
      <div class="domino-head">
        <span class="domino-cat">${def.categoryLabel}</span>
        <span class="domino-key">${idx + 1}</span>
      </div>
      <div class="domino-body">
        <div class="domino-half domino-lhs">${def.lhsHtml}</div>
        <div class="domino-arrow" aria-hidden="true">→</div>
        <div class="domino-half domino-rhs">${def.rhsHtml}</div>
      </div>
    `;

    card.addEventListener('pointerenter', () => cb.onHover());

    // Pointer-based drag-and-drop + clean tap/click support
    let startX = 0;
    let startY = 0;
    let isDragging = false;
    let ghost: HTMLElement | null = null;

    const cleanupDrag = () => {
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
      card.classList.remove('is-dragging');
      document.body.classList.remove('domino-dragging');
    };

    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      startX = e.clientX;
      startY = e.clientY;
      isDragging = false;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!isDragging && Math.hypot(dx, dy) > 10) {
          isDragging = true;
          card.classList.add('is-dragging');
          document.body.classList.add('domino-dragging');
          ghost = card.cloneNode(true) as HTMLElement;
          ghost.className = `domino-card cat-${def.category} domino-ghost`;
          document.body.appendChild(ghost);
        }
        if (isDragging && ghost) {
          ghost.style.left = `${ev.clientX}px`;
          ghost.style.top = `${ev.clientY}px`;
        }
      };

      const onUp = (ev: PointerEvent) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (isDragging) {
          cleanupDrag();
          cb.onDropDomino(ruleId, ev.clientX, ev.clientY);
        } else {
          cb.onSelectDomino(ruleId);
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });

    // Also allow keyboard Enter/Space activation
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        cb.onSelectDomino(ruleId);
      }
    });

    container.appendChild(card);
  });
}
