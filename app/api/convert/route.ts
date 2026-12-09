import { ConvertError, convertUrl } from "@/lib/convert/convert-url";

export async function POST(request: Request) {
  let url = "";
  try {
    const body = await request.json();
    url = typeof body?.url === "string" ? body.url : "";
  } catch {
    // 본문이 JSON이 아니면 빈 주소로 취급해 invalid-url로 응답한다.
  }

  try {
    return Response.json(await convertUrl(url));
  } catch (e) {
    if (e instanceof ConvertError) {
      return Response.json(
        { code: e.code, message: e.message },
        { status: e.code === "invalid-url" ? 400 : 422 }
      );
    }
    return Response.json(
      { code: "fetch-failed", message: "변환 중 예상하지 못한 오류가 발생했어요." },
      { status: 500 }
    );
  }
}
