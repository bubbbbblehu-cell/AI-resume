from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

app = FastAPI(title="AI简历定制系统")

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 初始化OpenAI客户端
client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL")
)


class ResumeRequest(BaseModel):
    job_description: str
    current_resume: str


class ResumeResponse(BaseModel):
    optimized_resume: str
    suggestions: list[str]
    match_score: int


@app.get("/")
def read_root():
    return {"message": "AI简历定制系统API"}


@app.post("/api/optimize-resume", response_model=ResumeResponse)
async def optimize_resume(request: ResumeRequest):
    """根据JD优化简历"""
    
    if not request.job_description or not request.current_resume:
        raise HTTPException(status_code=400, detail="JD和简历内容不能为空")
    
    try:
        # 构建提示词
        prompt = f"""你是一位专业的简历优化顾问。请根据以下岗位JD，优化用户的简历。

【岗位JD】
{request.job_description}

【当前简历】
{request.current_resume}

请完成以下任务：
1. 分析JD中的关键技能、经验要求和职责
2. 优化简历内容，使其更匹配JD要求
3. 调整项目经历和技能描述的顺序和表述
4. 提供3-5条具体的优化建议
5. 评估优化后的匹配度（0-100分）

请按以下JSON格式返回：
{{
  "optimized_resume": "优化后的完整简历内容",
  "suggestions": ["建议1", "建议2", "建议3"],
  "match_score": 85
}}
"""
        
        # 调用AI API
        response = client.chat.completions.create(
            model="gpt-4o-mini",  # 或使用 qwen-plus 等
            messages=[
                {"role": "system", "content": "你是一位专业的简历优化顾问，擅长根据岗位要求定制简历。"},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            response_format={"type": "json_object"}
        )
        
        import json
        result = json.loads(response.choices[0].message.content)
        
        return ResumeResponse(
            optimized_resume=result.get("optimized_resume", ""),
            suggestions=result.get("suggestions", []),
            match_score=result.get("match_score", 0)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"优化失败: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

