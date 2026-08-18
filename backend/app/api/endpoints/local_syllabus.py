from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from motor.motor_asyncio import AsyncIOMotorCollection
from app.database.mongodb import get_local_syllabus_collection
from app.schemas.local_syllabus import LocalSyllabus, LocalSyllabusCreate, LocalSyllabusUpdate

router = APIRouter()

@router.post("/", response_model=LocalSyllabus, status_code=status.HTTP_201_CREATED)
async def create_local_syllabus(
    syllabus_in: LocalSyllabusCreate,
    collection: AsyncIOMotorCollection = Depends(get_local_syllabus_collection)
):
    syllabus = LocalSyllabus(**syllabus_in.dict())
    await collection.insert_one(syllabus.dict(by_alias=True))
    return syllabus

@router.get("/", response_model=List[LocalSyllabus])
async def list_local_syllabuses(
    collection: AsyncIOMotorCollection = Depends(get_local_syllabus_collection)
):
    cursor = collection.find({})
    syllabuses = await cursor.to_list(length=100)
    return syllabuses

@router.get("/{course_code}", response_model=LocalSyllabus)
async def get_local_syllabus(
    course_code: str,
    collection: AsyncIOMotorCollection = Depends(get_local_syllabus_collection)
):
    syllabus = await collection.find_one({"course_code": course_code})
    if syllabus is None:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    return syllabus

@router.put("/{course_code}", response_model=LocalSyllabus)
async def update_local_syllabus(
    course_code: str,
    syllabus_in: LocalSyllabusUpdate,
    collection: AsyncIOMotorCollection = Depends(get_local_syllabus_collection)
):
    syllabus_dict = syllabus_in.dict(exclude_unset=True)
    result = await collection.update_one(
        {"course_code": course_code},
        {"$set": syllabus_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    
    updated_syllabus = await collection.find_one({"course_code": course_code})
    return updated_syllabus
