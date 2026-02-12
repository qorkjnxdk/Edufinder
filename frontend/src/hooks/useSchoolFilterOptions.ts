import { useMemo } from 'react';
import { School } from 'src/types/school/school.ts';

const useSchoolFilterOptions = (schools: School[]) => {
  return useMemo(() => {
    const locations = Array.from(new Set(schools.map(s => s.location ?? '').filter(Boolean))).sort();

    const CCAs = Array.from(
      new Set(
        schools.flatMap(s => s.ccas?.map(c => c.name) ?? [])
      )
    ).sort();

    const Subjects = Array.from(
      new Set(
        schools.flatMap(s => s.subjects ?? [])
      )
    ).sort();

    const NatureCodes = Array.from(
      new Set(schools.map(s => String(s.natureCode ?? '')).filter(Boolean))
    ).sort();

    const SchoolTypes = Array.from(
      new Set(schools.map(s => String(s.type ?? '')).filter(Boolean))
    ).sort();

    const SessionCodes = Array.from(
      new Set(schools.map(s => String(s.sessionCode ?? '')).filter(Boolean))
    ).sort();

    const Levels = Array.from(
      new Set(schools.map(s => String(s.level ?? '')).filter(Boolean))
    ).sort();

    return { locations, CCAs, Subjects, NatureCodes, SchoolTypes, SessionCodes, Levels };
  }, [schools]);
};

export default useSchoolFilterOptions;