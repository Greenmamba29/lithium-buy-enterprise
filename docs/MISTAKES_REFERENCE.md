# Mistakes Reference Guide - Quick Lookup

**Purpose:** Quick reference of all mistakes encountered during development to prevent repetition during rebuild.

---

## 🚨 Critical Mistakes (Must Avoid)

### 1. Merge Conflict Markers Left in Code
**Error:** `error TS1185: Merge conflict marker encountered.`  
**Location:** Any file with `<<<<<<< HEAD`, `=======`, `>>>>>>> branch`  
**Fix:** Always search for conflict markers before committing  
**Command:** `grep -r "<<<<<<< HEAD" .`  
**Prevention:** Pre-commit hook to detect conflict markers

### 2. Package-Lock.json Out of Sync
**Error:** `npm error Missing: @types/nodemailer@6.4.21 from lock file`  
**Location:** CI/CD pipeline during `npm ci`  
**Fix:** Run `npm install` locally and commit updated `package-lock.json`  
**Prevention:** Always commit `package-lock.json` with dependency changes

### 3. TypeScript Optional Parameter Type Error
**Error:** `Argument of type '{}' is not assignable to parameter of type 'QueueOptions | undefined'`  
**Location:** `server/jobs/queue.ts` - BullMQ Queue/Worker constructors  
**Fix:** Use `undefined` instead of `{}` for optional parameters  
**Example:**
```typescript
// ❌ WRONG
new Queue("name", connectionOpts ? { connection: connectionOpts } : {})

// ✅ CORRECT
const options = connectionOpts ? { connection: connectionOpts } : undefined;
new Queue("name", options)
```

### 4. Missing Type Declarations
**Error:** `Cannot find module '@daily-co/daily-js' or its corresponding type declarations`  
**Location:** Any file importing packages without TypeScript definitions  
**Fix:** Create `global.d.ts` or install `@types/*` packages  
**Example:**
```typescript
// client/src/types/global.d.ts
declare module '@daily-co/daily-js' {
  export class DailyIframe { ... }
}
```

### 5. Test Configuration Mismatch
**Error:** Tests fail during TypeScript compilation  
**Location:** `vitest.config.ts` and `tsconfig.json`  
**Fix:** Create `tsconfig.test.json` and reference in `vitest.config.ts`  
**Example:**
```typescript
// vitest.config.ts
typecheck: {
  tsconfig: './tsconfig.test.json',
}

// tsconfig.test.json
{
  "extends": "./tsconfig.json",
  "include": ["**/*.test.ts", "**/*.test.tsx"],
  "compilerOptions": {
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  }
}
```

---

## ⚠️ Common Mistakes

### 6. Inconsistent Type Names
**Error:** `Type 'ApiSupplier' is not assignable to type 'Supplier'`  
**Location:** Files using different type definitions  
**Fix:** Use shared type definitions from `shared/` directory  
**Prevention:** Define types once, import everywhere

### 7. Missing Optional Properties
**Error:** `Property 'error' is missing in type '{ status: string }'`  
**Location:** Health check functions, API responses  
**Fix:** Always include optional properties explicitly  
**Example:**
```typescript
// ❌ WRONG
return { status: "healthy" };

// ✅ CORRECT
return { status: "healthy", error: undefined };
```

### 8. Interface Implementation Errors
**Error:** `Property 'prefix' is private but type 'Store' requires it to be public`  
**Location:** Custom class implementing interface  
**Fix:** Make required properties `public`  
**Example:**
```typescript
class UpstashStore implements Store {
  public prefix: string; // Must be public, not private
}
```

### 9. Function Name Mismatches
**Error:** `Cannot find name 'getUserGrowth'`  
**Location:** Route handlers referencing non-existent functions  
**Fix:** Verify function names match actual exports  
**Prevention:** Use TypeScript to catch missing function errors

### 10. Circuit Breaker Removal
**Error:** Loss of fault tolerance for external API calls  
**Location:** `server/services/videoService.ts`  
**Fix:** Preserve circuit breaker pattern during merges  
**Prevention:** Document architectural patterns in ADRs

---

## 🔧 Process Mistakes

### 11. Not Waiting for CI
**Mistake:** Pushing multiple commits without waiting for CI  
**Impact:** Multiple failing runs, hard to identify root cause  
**Fix:** Always wait for CI to complete before next commit  
**Prevention:** Monitor CI status, set up notifications

### 12. Reverting Fixes Without Understanding
**Mistake:** User reverting agent fixes without reading commit messages  
**Impact:** Same errors reoccur  
**Fix:** Read commit messages, understand why fixes were made  
**Prevention:** Better commit messages, code review process

### 13. Multiple Simultaneous PR Fixes
**Mistake:** Trying to fix multiple PRs at once  
**Impact:** Confusion, incomplete fixes  
**Fix:** Fix one PR completely before moving to next  
**Prevention:** PR prioritization system

---

## 📋 Quick Checklist Before Committing

- [ ] No merge conflict markers (`grep -r "<<<<<<< HEAD" .`)
- [ ] `package-lock.json` is updated if dependencies changed
- [ ] TypeScript compiles without errors (`npm run check`)
- [ ] Tests pass locally (`npm test`)
- [ ] No `undefined` type errors
- [ ] All optional properties are explicitly set
- [ ] Interface implementations have correct property visibility
- [ ] Function names match actual exports
- [ ] CI passes before moving to next task

---

## 🎯 Rebuild Priorities

1. **Start Fresh:** New branch from clean main
2. **Backend First:** Complete backend before frontend features
3. **Tests First:** Write tests as you build (TDD)
4. **Type Safety:** Strict TypeScript from day one
5. **CI/CD Early:** Set up pipeline before features
6. **One Feature:** Complete fully before moving on
7. **Documentation:** Document as you build
8. **Code Reviews:** Review all PRs before merging

---

**Remember:** Reference this document when making decisions during rebuild!
