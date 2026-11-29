import React, { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { TcoModel } from '../types';

interface TcoCalculatorProps {
  model?: TcoModel;
}

/**
 * 纯函数安全四则运算解析器（无 eval / new Function，满足严格浏览器 CSP 安全要求）
 * 支持 +, -, *, /, 括号与变量名替换
 */
function evaluateSafeFormula(expr: string, vars: Record<string, number>): number {
  const replaced = expr.replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (name) =>
    String(vars[name] ?? 0)
  );
  const tokens = replaced.match(/(\d+(?:\.\d+)?|[+\-*/()])/g) || [];
  let pos = 0;

  function parseExpr(): number {
    let left = parseTerm();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const op = tokens[pos++];
      const right = parseFactor();
      left = op === '*' ? left * right : right === 0 ? 0 : left / right;
    }
    return left;
  }

  function parseFactor(): number {
    if (pos >= tokens.length) return 0;
    const tok = tokens[pos];
    if (tok === '(') {
      pos++;
      const val = parseExpr();
      if (tokens[pos] === ')') pos++;
      return val;
    }
    if (tok === '-') {
      pos++;
      return -parseFactor();
    }
    pos++;
    return Number(tok || 0);
  }

  const result = parseExpr();
  return Number.isFinite(result) ? Math.round(result) : 0;
}

export const TcoCalculator: React.FC<TcoCalculatorProps> = ({ model }) => {
  const initialVars = useMemo(() => {
    const map: Record<string, number> = {};
    (model?.sliders || []).forEach((s) => {
      map[s.key] = s.defaultValue;
    });
    return map;
  }, [model]);

  const [values, setValues] = useState<Record<string, number>>(initialVars);

  React.useEffect(() => {
    setValues(initialVars);
  }, [initialVars]);

  if (!model) return null;

  const computedItems = model.itemsTemplate.map((item) => ({
    name: item.name,
    cost: evaluateSafeFormula(item.formula, values),
  }));

  const isDualCompare = Boolean(model.compareMode && computedItems.length >= 2);
  const schemeACost = computedItems[0]?.cost || 0;
  const schemeBCost = computedItems[1]?.cost || 0;
  const compareDiff = Math.abs(schemeACost - schemeBCost);
  const cheaperScheme =
    schemeACost === schemeBCost
      ? '两方案接近打平'
      : `${(schemeACost < schemeBCost ? computedItems[0].name : computedItems[1].name).split('（')[0]} 更省`;

  const hiddenTotal = computedItems.reduce((acc, item) => acc + item.cost, 0);
  const fullTotal = isDualCompare ? compareDiff : model.basePrice + hiddenTotal;

  return (
    <section className="panel tco-panel">
      <div className="panel-header">
        <h3>
          <Calculator size={18} /> {model.title}
        </h3>
        <span className="panel-sub">{model.subtitle}</span>
      </div>

      <div className="tco-grid">
        <div className="tco-sliders">
          {model.sliders.map((s) => {
            const val = values[s.key] ?? s.defaultValue;
            return (
              <div key={s.key} className="tco-slider-row">
                <div className="tco-slider-top">
                  <span>{s.label}</span>
                  <strong>{val.toLocaleString('zh-CN')}</strong>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                  }
                />
              </div>
            );
          })}
        </div>

        <div className="tco-summary-box">
          <div className="tco-compare-cards">
            <div className="tco-stat">
              <span>
                {isDualCompare
                  ? `${computedItems[0].name.split('（')[0]} 实测估算`
                  : model.basePriceLabel}
              </span>
              <strong>
                {(isDualCompare ? schemeACost : model.basePrice).toLocaleString('zh-CN')}{' '}
                <small>{model.unit}</small>
              </strong>
            </div>
            <div className="tco-stat highlight">
              <span>
                {isDualCompare
                  ? `两方案隐性支出差额（${cheaperScheme}）`
                  : '算上隐性支出后真实总计'}
              </span>
              <strong>
                {fullTotal.toLocaleString('zh-CN')} <small>{model.unit}</small>
              </strong>
            </div>
          </div>

          <div className="tco-breakdown">
            {computedItems.map((item) => (
              <div key={item.name} className="tco-line">
                <span>{item.name}</span>
                <strong>
                  {isDualCompare ? '' : '+'}
                  {item.cost.toLocaleString('zh-CN')} {model.unit}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
