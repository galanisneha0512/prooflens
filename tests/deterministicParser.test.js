import { describe, expect, it } from 'vitest';
import {
  parsePackageJson,
  parsePomXml,
  parsePyprojectToml,
  parseRequirementsTxt,
} from '../src/core/deterministicParser.js';

describe('deterministicParser', () => {
  it('parses dependencies and devDependencies from package.json', () => {
    const raw = JSON.stringify({
      dependencies: { react: '^19.0.0', Express: '^4.21.0' },
      devDependencies: { vitest: '^5.0.0' },
    });
    expect(parsePackageJson(raw)).toEqual(['react', 'express', 'vitest']);
  });

  it('returns empty array for malformed package.json', () => {
    expect(parsePackageJson('{bad json')).toEqual([]);
  });

  it('parses pinned packages from requirements.txt ignoring comments and flags', () => {
    const raw = `
      # API framework
      fastapi==0.115.0
      uvicorn[standard]>=0.30.0
      -r base.txt
      pytest
    `;
    expect(parseRequirementsTxt(raw)).toEqual(['fastapi', 'uvicorn', 'pytest']);
  });

  it('extracts known python packages from pyproject.toml', () => {
    const raw = `
      [project]
      dependencies = ["fastapi>=0.110", "pydantic>=2.0", "pytest"]
    `;
    expect(parsePyprojectToml(raw)).toEqual(expect.arrayContaining(['fastapi', 'pydantic', 'pytest']));
  });

  it('extracts artifactIds from pom.xml', () => {
    const raw = `
      <dependencies>
        <dependency><artifactId>spring-boot-starter-web</artifactId></dependency>
        <dependency><artifactId>spring-boot-starter-data-jpa</artifactId></dependency>
      </dependencies>
    `;
    expect(parsePomXml(raw)).toEqual(['spring-boot-starter-web', 'spring-boot-starter-data-jpa']);
  });
});
