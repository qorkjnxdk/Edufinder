import TopSchools from '../Shared/SchoolList.tsx';
import Header from 'src/layouts/full/header/Header';
import { useSchoolContext } from 'src/context/SchoolProvider.tsx';
import { useEffect, useState } from 'react';
import { School } from 'src/types/school/school.ts';

//Filtering logic (Reruns after every filter placement/removal)
const filterSchools = (
  schools: School[],
  searchValue: string,
  selectedLocations: string[],
  selectedCCAs: string[],
  selectedSubjects: string[],
  selectedNatureCodes: string[],
  selectedSchoolTypes: string[],
  selectedSessionCodes: string[],
  selectedLevels: string[],
  minCOP: number,
  maxCOP: number
): School[] => {
  return schools.filter((school) => {
    const nameMatch = school.name?.toLowerCase().includes(searchValue.toLowerCase());
    const locMatch = selectedLocations.length === 0 || selectedLocations.includes(school.location);
    const ccaMatch = selectedCCAs.length === 0 || selectedCCAs.some(cca => school.ccas?.some(c => c.name === cca));
    const subjectMatch = selectedSubjects.length === 0 || selectedSubjects.some(sub => school.subjects?.includes(sub));
    const natureMatch = selectedNatureCodes.length === 0 || selectedNatureCodes.includes(school.natureCode);
    const typeMatch = selectedSchoolTypes.length === 0 || selectedSchoolTypes.includes(school.type);
    const sessionMatch = selectedSessionCodes.length === 0 || selectedSessionCodes.includes(school.sessionCode);
    const levelMatch = selectedLevels.length === 0 || selectedLevels.includes(school.level);
    const copMatch = !school.minCutOffPoint || !school.maxCutOffPoint ||
      (school.minCutOffPoint >= minCOP && school.maxCutOffPoint <= maxCOP);

    return nameMatch && locMatch && ccaMatch && subjectMatch && natureMatch && typeMatch && sessionMatch && levelMatch && copMatch;
  });
};

const Dashboard = () => {

  const { schoolMap, isLoading } = useSchoolContext();
  const [ schools, setSchools ] = useState<School[]>([]);
  const [ searchValue, setSearchValue ] = useState('');
  const [ filteredSchools, setFilteredSchools] = useState<School[]>([]);

  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedCCAs, setSelectedCCAs] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedNatureCodes, setSelectedNatureCodes] = useState<string[]>([]);
  const [selectedSchoolTypes, setSelectedSchoolTypes] = useState<string[]>([]);
  const [selectedSessionCodes, setSelectedSessionCodes] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [minCOP, setMinCOP] = useState('4');
  const [maxCOP, setMaxCOP] = useState('32');

  useEffect(() => {
    if (schoolMap && schoolMap.size > 0) {
      const allSchools = Array.from(schoolMap.values());
      setSchools(allSchools);

      const min = parseInt(minCOP, 10) || 4;
      const max = parseInt(maxCOP, 10) || 32;

      const filtered = filterSchools(
        allSchools,
        searchValue,
        selectedLocations,
        selectedCCAs,
        selectedSubjects,
        selectedNatureCodes,
        selectedSchoolTypes,
        selectedSessionCodes,
        selectedLevels,
        min,
        max
      );

      setFilteredSchools(filtered);
    }
  }, [
    schoolMap,
    searchValue,
    selectedLocations,
    selectedCCAs,
    selectedSubjects,
    selectedNatureCodes,
    selectedSchoolTypes,
    selectedSessionCodes,
    selectedLevels,
    minCOP,
    maxCOP
  ]);

  if (isLoading) return <div>Loading...</div>;

  return (
    <>
      <Header
        setSearchValue={setSearchValue}

        selectedLocations={selectedLocations}
        setSelectedLocations={setSelectedLocations}

        selectedCCAs={selectedCCAs}
        setSelectedCCAs={setSelectedCCAs}

        selectedSubjects={selectedSubjects}
        setSelectedSubjects={setSelectedSubjects}

        selectedNatureCodes={selectedNatureCodes}
        setSelectedNatureCodes={setSelectedNatureCodes}

        selectedSchoolTypes={selectedSchoolTypes}
        setSelectedSchoolTypes={setSelectedSchoolTypes}

        selectedSessionCodes={selectedSessionCodes}
        setSelectedSessionCodes={setSelectedSessionCodes}

        selectedLevels={selectedLevels}
        setSelectedLevels={setSelectedLevels}

        minCOP={minCOP}
        setMinCOP={setMinCOP}
        maxCOP={maxCOP}
        setMaxCOP={setMaxCOP}

        schools={schools}
      />
      <div className="lg:col-span-8 col-span-12 pt-8">
        <TopSchools schools={filteredSchools} />
      </div>
    </>
  );
};

export default Dashboard;
